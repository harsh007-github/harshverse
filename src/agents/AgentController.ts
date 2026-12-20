import { AGENT_LIST, AGENTS, type AgentId } from "./agents.config";
import type {
  AgentAction,
  AgentLogEntry,
  AgentRuntimeState,
  SectionSequence,
  SequenceStep,
} from "./types";

type SnapshotListener = () => void;

function nowTime(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export class AgentController {
  private states = new Map<AgentId, AgentRuntimeState>();
  private cursorEls = new Map<AgentId, HTMLElement>();
  private labelEls = new Map<AgentId, HTMLElement>();
  private statusEls = new Map<AgentId, HTMLElement>();
  private listeners = new Set<SnapshotListener>();

  private rafId: number | null = null;
  private isRunning = false;
  private isTabHidden = false;
  private enabled = true;
  private activeRunToken = 0;
  private completedSections = new Set<string>();
  private activeSection = "hero";

  private logSeq = 0;
  private logs: AgentLogEntry[] = [];
  private activeCount = 0;
  private pendingTimers = new Set<number>();

  private handleResizeBound: () => void;
  private handleScrollBound: () => void;
  private handleVisibilityBound: () => void;

  constructor() {
    const w = typeof window !== "undefined" ? window.innerWidth : 1280;
    const h = typeof window !== "undefined" ? window.innerHeight : 720;

    for (const cfg of AGENT_LIST) {
      const startX = w * cfg.restOffset.x;
      const startY = h * cfg.restOffset.y;
      this.states.set(cfg.id, {
        id: cfg.id,
        x: startX,
        y: startY,
        targetX: startX,
        targetY: startY,
        targetSelector: null,
        targetAnchor: "top-left",
        action: "idle",
        status: "ready",
        visible: false,
        active: false,
      });
    }

    this.handleResizeBound = () => this.recomputeTargets();
    this.handleScrollBound = () => this.recomputeTargets();
    this.handleVisibilityBound = () => {
      this.isTabHidden = document.hidden;
      if (this.isTabHidden) {
        this.stopLoop();
      } else if (this.hasActiveMotion()) {
        this.startLoop();
      }
    };
  }

  public mount() {
    window.addEventListener("resize", this.handleResizeBound, { passive: true });
    window.addEventListener("scroll", this.handleScrollBound, { passive: true });
    document.addEventListener("visibilitychange", this.handleVisibilityBound);
  }

  public unmount() {
    window.removeEventListener("resize", this.handleResizeBound);
    window.removeEventListener("scroll", this.handleScrollBound);
    document.removeEventListener("visibilitychange", this.handleVisibilityBound);
    this.cancel();
    this.stopLoop();
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.cancel();
      this.stopLoop();
      for (const s of this.states.values()) {
        s.visible = false;
        s.active = false;
        s.action = "idle";
        s.status = "idle";
      }
      this.syncCursorDOM();
      this.pushLog("architect", "idle", "Static build complete (reduced motion / touch mode)");
      this.emit();
    }
  }

  public registerCursorDOM(
    id: AgentId,
    el: HTMLElement | null,
    labelEl: HTMLElement | null,
    statusEl: HTMLElement | null
  ) {
    if (el) this.cursorEls.set(id, el);
    else this.cursorEls.delete(id);

    if (labelEl) this.labelEls.set(id, labelEl);
    else this.labelEls.delete(id);

    if (statusEl) this.statusEls.set(id, statusEl);
    else this.statusEls.delete(id);
  }

  public subscribe(listener: SnapshotListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getLogs(): AgentLogEntry[] {
    return this.logs;
  }

  public getActiveSection(): string {
    return this.activeSection;
  }

  public getActiveCount(): number {
    return this.activeCount;
  }

  public hasCompleted(sectionId: string): boolean {
    return this.completedSections.has(sectionId);
  }

  public setActiveSection(sectionId: string) {
    if (this.activeSection !== sectionId) {
      this.activeSection = sectionId;
      this.emit();
    }
  }

  public pushLog(agent: AgentId, action: AgentAction, message: string) {
    const entry: AgentLogEntry = {
      id: ++this.logSeq,
      agent,
      action,
      message,
      timestamp: nowTime(),
    };
    this.logs = [...this.logs.slice(-29), entry];
    this.emit();
  }

  public cancel() {
    this.activeRunToken++;
    for (const t of this.pendingTimers) {
      window.clearTimeout(t);
    }
    this.pendingTimers.clear();
    this.activeCount = 0;
    for (const s of this.states.values()) {
      s.active = false;
      s.action = "idle";
    }
    this.emit();
  }

  public resetSection(sectionId: string) {
    this.completedSections.delete(sectionId);
  }

  public async runSequence(seq: SectionSequence, force = false) {
    if (!this.enabled) {
      this.completedSections.add(seq.id);
      return;
    }
    if (!force && this.completedSections.has(seq.id)) return;

    this.completedSections.add(seq.id);
    const token = ++this.activeRunToken;
    this.activeSection = seq.id;

    for (const step of seq.steps) {
      if (token !== this.activeRunToken) return;
      await this.executeStep(step, token);
    }

    if (token === this.activeRunToken) {
      this.parkAgents();
      this.activeCount = 0;
      this.emit();
    }
  }

  private async executeStep(step: SequenceStep, token: number): Promise<void> {
    if (token !== this.activeRunToken) return;

    if (step.type === "wait") {
      await this.sleep(step.duration);
      return;
    }

    if (step.type === "parallel") {
      await Promise.all(step.steps.map((s) => this.executeStep(s, token)));
      return;
    }

    const state = this.states.get(step.agent);
    if (!state) return;

    state.visible = true;
    state.active = true;
    this.recomputeActiveCount();

    if (step.type === "move") {
      state.action = "move";
      state.status = step.status ?? "moving";
      state.targetSelector = step.target;
      state.targetAnchor = step.anchor ?? "top-left";
      this.updateTargetFromSelector(state);
      this.startLoop();
      this.syncCursorDOM();
      await this.sleep(step.duration ?? 480);
      return;
    }

    // Action steps: draw, type, select, reveal, review
    state.action = step.type;
    state.status = step.type;
    state.targetSelector = step.target;
    this.updateTargetFromSelector(state);
    this.startLoop();
    this.syncCursorDOM();

    const targetEl = document.querySelector<HTMLElement>(step.target);
    if (targetEl) {
      targetEl.dataset.agentOutline = "true";
      targetEl.style.setProperty("--agent-outline-color", AGENTS[step.agent].color);
    }

    this.pushLog(step.agent, step.type, step.message);
    await this.sleep(step.duration ?? 520);

    if (targetEl && token === this.activeRunToken) {
      delete targetEl.dataset.agentOutline;
    }
  }

  private parkAgents() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const cfg of AGENT_LIST) {
      const s = this.states.get(cfg.id);
      if (!s) continue;
      s.active = false;
      s.action = "idle";
      s.status = "idle";
      s.targetSelector = null;
      s.targetX = Math.max(40, w * cfg.restOffset.x - 40);
      s.targetY = Math.max(80, h * cfg.restOffset.y);
    }
    this.syncCursorDOM();
    this.startLoop();
  }

  private recomputeTargets() {
    for (const s of this.states.values()) {
      if (s.targetSelector) {
        this.updateTargetFromSelector(s);
      }
    }
  }

  private updateTargetFromSelector(state: AgentRuntimeState) {
    if (!state.targetSelector) return;
    const el = document.querySelector<HTMLElement>(state.targetSelector);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let x = rect.left + 12;
    let y = rect.top + 12;

    if (state.targetAnchor === "center") {
      x = rect.left + rect.width * 0.5;
      y = rect.top + rect.height * 0.5;
    } else if (state.targetAnchor === "right") {
      x = rect.right - 20;
      y = rect.top + rect.height * 0.5;
    } else if (state.targetAnchor === "bottom-right") {
      x = rect.right - 16;
      y = rect.bottom - 16;
    }

    // Clamp to visible viewport
    state.targetX = Math.max(12, Math.min(window.innerWidth - 110, x));
    state.targetY = Math.max(12, Math.min(window.innerHeight - 40, y));
  }

  private hasActiveMotion(): boolean {
    for (const s of this.states.values()) {
      const dx = Math.abs(s.targetX - s.x);
      const dy = Math.abs(s.targetY - s.y);
      if (dx > 0.6 || dy > 0.6 || s.active) return true;
    }
    return false;
  }

  private startLoop() {
    if (this.isRunning || this.isTabHidden || !this.enabled) return;
    this.isRunning = true;
    const tick = () => {
      if (this.isTabHidden || !this.enabled) {
        this.stopLoop();
        return;
      }

      let stillMoving = false;
      for (const cfg of AGENT_LIST) {
        const s = this.states.get(cfg.id);
        if (!s) continue;
        const dx = s.targetX - s.x;
        const dy = s.targetY - s.y;

        if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
          s.x += dx * cfg.speed;
          s.y += dy * cfg.speed;
          stillMoving = true;
        } else {
          s.x = s.targetX;
          s.y = s.targetY;
        }

        if (s.active) stillMoving = true;

        const el = this.cursorEls.get(cfg.id);
        if (el) {
          el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
          el.style.opacity = s.visible ? (s.active ? "1" : "0.42") : "0";
        }
      }

      if (stillMoving) {
        this.rafId = window.requestAnimationFrame(tick);
      } else {
        this.stopLoop();
      }
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private stopLoop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.isRunning = false;
  }

  private syncCursorDOM() {
    for (const cfg of AGENT_LIST) {
      const s = this.states.get(cfg.id);
      if (!s) continue;
      const el = this.cursorEls.get(cfg.id);
      if (el) {
        el.style.opacity = s.visible ? (s.active ? "1" : "0.42") : "0";
      }
      const statusEl = this.statusEls.get(cfg.id);
      if (statusEl) {
        statusEl.textContent = s.active ? s.status : "";
      }
      const labelEl = this.labelEls.get(cfg.id);
      if (labelEl) {
        labelEl.style.borderColor = s.active ? cfg.color : "rgba(255,255,255,0.12)";
      }
    }
  }

  private recomputeActiveCount() {
    let count = 0;
    for (const s of this.states.values()) {
      if (s.active) count++;
    }
    this.activeCount = count;
    this.emit();
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        this.pendingTimers.delete(id);
        resolve();
      }, ms);
      this.pendingTimers.add(id);
    });
  }

  private emit() {
    for (const l of this.listeners) l();
  }
}
