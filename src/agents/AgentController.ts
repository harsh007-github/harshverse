import { AGENT_LIST, AGENTS, type AgentId } from "./agents.config";
import type {
  ActionStepMode,
  AgentAction,
  AgentLogEntry,
  AgentRuntimeState,
  CursorAnchor,
  SectionSequence,
  SequenceStep,
  TargetBuildSnapshot,
  TargetBuildState,
} from "./types";

type SnapshotListener = () => void;
type ConcreteBuildAction = "draw" | "type" | "select" | "reveal" | "review";

interface ActiveActionTask {
  taskId: number;
  token: number;
  agent: AgentId;
  action: ConcreteBuildAction;
  mode: ActionStepMode;
  targetId: string;
  targetSelector: string;
  targetEl: HTMLElement;
  anchor: CursorAnchor | null;
  phase: "approach" | "perform";
  approachStart: number;
  approachDuration: number;
  performStart: number;
  duration: number;
  count: number;
  subStep: number;
  alreadyBuilt: boolean;
  lastNotifiedProgress: number;
  resolve: (completed: boolean) => void;
}

interface Point {
  x: number;
  y: number;
}

interface LineRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

const STATIC_BUILT_SNAPSHOT: TargetBuildSnapshot = Object.freeze({
  id: "",
  state: "built",
  agent: null,
  action: null,
  progress: 1,
  built: true,
  reviewed: false,
  reviewedBy: null,
  subStep: 999,
});

function nowTime(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function normalizeTargetId(selectorOrId: string): string {
  return selectorOrId.startsWith("#") ? selectorOrId.slice(1) : selectorOrId;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function isRectInViewport(rect: DOMRect, margin = 120): boolean {
  if (typeof window === "undefined") return true;
  if (rect.width === 0 && rect.height === 0) return false;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return (
    rect.bottom >= -margin &&
    rect.top <= vh + margin &&
    rect.right >= -margin &&
    rect.left <= vw + margin
  );
}

function toLineRect(r: DOMRect): LineRect {
  return {
    left: r.left,
    right: r.right,
    top: r.top,
    bottom: r.bottom,
    width: r.width,
    height: r.height,
  };
}

function getTextLineRects(el: HTMLElement): LineRect[] {
  if (typeof document === "undefined") return [toLineRect(el.getBoundingClientRect())];

  const range = document.createRange();
  try {
    range.selectNodeContents(el);
    const raw = range.getClientRects();
    const lines: LineRect[] = [];

    for (let i = 0; i < raw.length; i++) {
      const r = raw.item(i);
      if (!r || r.width < 2 || r.height < 2) continue;

      const last = lines[lines.length - 1];
      if (last && Math.abs(r.top - last.top) < 8) {
        last.left = Math.min(last.left, r.left);
        last.right = Math.max(last.right, r.right);
        last.top = Math.min(last.top, r.top);
        last.bottom = Math.max(last.bottom, r.bottom);
        last.width = last.right - last.left;
        last.height = last.bottom - last.top;
      } else {
        lines.push(toLineRect(r));
      }
      if (lines.length >= 8) break;
    }

    if (lines.length > 0) return lines;
  } catch {
    // Fallback to element bounding rect
  } finally {
    range.detach();
  }

  return [toLineRect(el.getBoundingClientRect())];
}

function getHighlightRects(el: HTMLElement): LineRect[] {
  const marks = el.querySelectorAll<HTMLElement>("mark, [data-build-kind='highlight']");
  if (marks.length === 0) return getTextLineRects(el);

  const rects: LineRect[] = [];
  for (let i = 0; i < marks.length; i++) {
    const node = marks.item(i);
    if (!node) continue;
    const r = node.getBoundingClientRect();
    if (r.width >= 2 && r.height >= 2) {
      rects.push(toLineRect(r));
    }
    if (rects.length >= 8) break;
  }

  return rects.length > 0 ? rects : getTextLineRects(el);
}

function sweepAcrossRects(rects: LineRect[], progress: number, yRatio = 0.55): Point {
  const fallback = rects[0];
  if (!fallback) return { x: 0, y: 0 };
  if (rects.length === 1) {
    return {
      x: fallback.left + fallback.width * progress,
      y: fallback.top + Math.min(fallback.height * yRatio, 40),
    };
  }

  let totalWidth = 0;
  for (const r of rects) totalWidth += r.width;
  if (totalWidth <= 0) {
    return { x: fallback.left, y: fallback.top + fallback.height * yRatio };
  }

  let remaining = progress * totalWidth;
  for (const r of rects) {
    if (remaining <= r.width) {
      return {
        x: r.left + remaining,
        y: r.top + Math.min(r.height * yRatio, 40),
      };
    }
    remaining -= r.width;
  }

  const last = rects[rects.length - 1] ?? fallback;
  return {
    x: last.right,
    y: last.top + Math.min(last.height * yRatio, 40),
  };
}

function resolveActionMode(
  action: ConcreteBuildAction,
  el: HTMLElement,
  explicitMode?: ActionStepMode
): ActionStepMode {
  if (explicitMode) return explicitMode;

  const kind = el.dataset.buildKind;
  if (kind === "stroke") return "stroke";
  if (kind === "highlight") return "sweep";
  if (kind === "text") return "sweep";
  if (kind === "card" || kind === "reveal") return "stagger";

  if (action === "draw") {
    if (el.tagName.toLowerCase() === "svg" || el.querySelector("svg line[data-build-stroke], .build-stroke")) {
      return "stroke";
    }
    return "perimeter";
  }
  if (action === "type") return "sweep";
  if (action === "select") return "sweep";
  if (action === "reveal") return "stagger";
  return "stamp";
}

function computeActionProgress(
  action: ConcreteBuildAction,
  mode: ActionStepMode,
  rawT: number
): number {
  const t = clamp01(rawT);
  if (action === "draw") {
    return mode === "stroke" ? easeInOutCubic(t) : easeInOutQuad(t);
  }
  if (action === "type") return t;
  if (action === "select") return easeInOutQuad(t);
  if (action === "reveal") return easeOutCubic(t);
  return easeInOutCubic(t);
}

function collectActionTargets(steps: SequenceStep[], out: Set<string>) {
  for (const step of steps) {
    if (step.type === "wait" || step.type === "move") continue;
    if (step.type === "parallel") {
      collectActionTargets(step.steps, out);
      continue;
    }
    out.add(step.target);
  }
}

export class AgentController {
  private states = new Map<AgentId, AgentRuntimeState>();
  private cursorEls = new Map<AgentId, HTMLElement>();
  private labelEls = new Map<AgentId, HTMLElement>();
  private statusEls = new Map<AgentId, HTMLElement>();
  private labelFlipped = new Map<AgentId, boolean>();
  private outlineCounts = new Map<HTMLElement, number>();
  private rafDrivenEls = new Set<HTMLElement>();
  private listeners = new Set<SnapshotListener>();

  // Build-state protocol maps
  private targetSnapshots = new Map<string, TargetBuildSnapshot>();
  private targetEls = new Map<string, HTMLElement>();
  private targetSelectors = new Map<string, string>();
  private targetListeners = new Map<string, Set<SnapshotListener>>();
  private sectionTargets = new Map<string, Set<string>>();

  // Active rAF-driven action tasks
  private nextTaskId = 0;
  private activeActions = new Map<number, ActiveActionTask>();

  private rafId: number | null = null;
  private lastFrameTime: number | null = null;
  private recomputeRafId: number | null = null;
  private pendingResize = false;

  private isRunning = false;
  private isTabHidden = false;
  private hasMounted = false;
  private enabled = true;
  private loggedStaticMode = false;

  private activeRunToken = 0;
  private currentRunSectionId: string | null = null;
  private completedSections = new Set<string>();
  private activeSection = "hero";

  private logSeq = 0;
  private logs: AgentLogEntry[] = [];
  private activeCount = 0;
  private pendingTimers = new Set<number>();

  private handleResizeBound: () => void;
  private handleScrollBound: () => void;
  private handleVisibilityBound: () => void;

  constructor(initialEnabled = true) {
    this.enabled = initialEnabled;
    this.syncBuildModeDOM();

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
      this.labelFlipped.set(cfg.id, false);
    }

    this.handleResizeBound = () => this.scheduleRecompute(true);
    this.handleScrollBound = () => this.scheduleRecompute(false);
    this.handleVisibilityBound = () => {
      this.isTabHidden = document.hidden;
      if (this.isTabHidden) {
        this.stopLoop();
      } else if (this.hasActiveWork()) {
        this.startLoop();
      }
    };
  }

  public mount() {
    if (this.hasMounted) return;
    this.hasMounted = true;
    this.isTabHidden = document.hidden;
    this.syncBuildModeDOM();
    window.addEventListener("resize", this.handleResizeBound, { passive: true });
    window.addEventListener("scroll", this.handleScrollBound, { passive: true });
    document.addEventListener("visibilitychange", this.handleVisibilityBound);
  }

  public unmount() {
    if (!this.hasMounted) return;
    this.hasMounted = false;
    window.removeEventListener("resize", this.handleResizeBound);
    window.removeEventListener("scroll", this.handleScrollBound);
    document.removeEventListener("visibilitychange", this.handleVisibilityBound);

    if (this.recomputeRafId !== null) {
      window.cancelAnimationFrame(this.recomputeRafId);
      this.recomputeRafId = null;
    }
    this.pendingResize = false;

    this.cancel({ commitActiveSection: false });
    this.stopLoop();
  }

  public setEnabled(enabled: boolean) {
    const changed = this.enabled !== enabled;
    this.enabled = enabled;
    this.syncBuildModeDOM();

    if (!enabled) {
      this.cancel({ commitActiveSection: false });
      this.stopLoop();
      this.commitAllTargets();

      for (const s of this.states.values()) {
        s.visible = false;
        s.active = false;
        s.action = "idle";
        s.status = "idle";
        s.targetSelector = null;
      }
      this.syncCursorDOM();

      if (!this.loggedStaticMode) {
        this.loggedStaticMode = true;
        this.pushLog("architect", "idle", "Static build complete (reduced motion / touch mode)");
      }
    } else if (changed) {
      this.loggedStaticMode = false;
      for (const id of this.targetSnapshots.keys()) {
        this.applyTargetDOM(id);
      }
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

    if (el) {
      this.labelFlipped.set(id, false);
      const s = this.states.get(id);
      if (s) {
        this.applyCursorTransform(id, s.x, s.y);
      }
      this.syncSingleCursorDOM(id);
    }
  }

  /** Register a section's action targets so they start in "pending" (live) or "built" (static). */
  public registerSection(seq: SectionSequence) {
    const rawTargets = new Set<string>(seq.targets ?? []);
    collectActionTargets(seq.steps, rawTargets);

    const ids = new Set<string>();
    const isCompleted = this.completedSections.has(seq.id);

    for (const rawTarget of rawTargets) {
      const id = normalizeTargetId(rawTarget);
      ids.add(id);
      this.targetSelectors.set(id, rawTarget);

      if (!this.targetSnapshots.has(id)) {
        const shouldStartBuilt = !this.enabled || isCompleted;
        this.writeTargetSnapshot(id, {
          id,
          state: shouldStartBuilt ? "built" : "pending",
          agent: null,
          action: null,
          progress: shouldStartBuilt ? 1 : 0,
          built: shouldStartBuilt,
          reviewed: false,
          reviewedBy: null,
          subStep: shouldStartBuilt ? 999 : 0,
        });
      } else {
        this.applyTargetDOM(id);
      }
    }

    this.sectionTargets.set(seq.id, ids);
  }

  /** Bind a live DOM ref to a target id and immediately mirror its current build state. */
  public registerTarget(idOrSelector: string, el: HTMLElement | null) {
    const id = normalizeTargetId(idOrSelector);
    if (el) {
      this.targetEls.set(id, el);
      if (!this.targetSelectors.has(id)) {
        this.targetSelectors.set(id, idOrSelector.startsWith("#") ? idOrSelector : `#${id}`);
      }
      this.applyTargetDOM(id);
    } else {
      this.targetEls.delete(id);
    }
  }

  /** Scoped subscription compatible with React useSyncExternalStore. */
  public subscribeTarget(idOrSelector: string, listener: SnapshotListener) {
    const id = normalizeTargetId(idOrSelector);
    let set = this.targetListeners.get(id);
    if (!set) {
      set = new Set<SnapshotListener>();
      this.targetListeners.set(id, set);
    }
    set.add(listener);

    return () => {
      const current = this.targetListeners.get(id);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) {
        this.targetListeners.delete(id);
      }
    };
  }

  /** Referentially stable snapshot lookup for React useSyncExternalStore. */
  public getTargetState(idOrSelector: string): TargetBuildSnapshot {
    const id = normalizeTargetId(idOrSelector);
    return this.targetSnapshots.get(id) ?? STATIC_BUILT_SNAPSHOT;
  }

  public setTargetState(
    idOrSelector: string,
    patch: Partial<Omit<TargetBuildSnapshot, "id">>
  ) {
    const id = normalizeTargetId(idOrSelector);
    const prev = this.targetSnapshots.get(id) ?? {
      id,
      state: this.enabled ? "pending" : "built",
      agent: null,
      action: null,
      progress: this.enabled ? 0 : 1,
      built: !this.enabled,
      reviewed: false,
      reviewedBy: null,
      subStep: this.enabled ? 0 : 999,
    };

    const nextState: TargetBuildState = patch.state ?? prev.state;
    const nextProgress =
      patch.progress !== undefined ? clamp01(patch.progress) : prev.progress;
    const nextReviewed = patch.reviewed ?? prev.reviewed;
    const nextBuilt =
      patch.built ?? (prev.built || nextState === "built" || nextState === "reviewed");

    this.writeTargetSnapshot(id, {
      id,
      state: nextState,
      agent: patch.agent !== undefined ? patch.agent : prev.agent,
      action: patch.action !== undefined ? patch.action : prev.action,
      progress: nextProgress,
      built: nextBuilt,
      reviewed: nextReviewed,
      reviewedBy: patch.reviewedBy !== undefined ? patch.reviewedBy : prev.reviewedBy,
      subStep: patch.subStep !== undefined ? patch.subStep : prev.subStep,
    });
  }

  public resetTargets(idsOrSelectors: string[]) {
    for (const raw of idsOrSelectors) {
      const id = normalizeTargetId(raw);
      const el = this.resolveTargetElement(id);
      if (el) {
        this.clearRafDriven(el);
      }
      const shouldStartBuilt = !this.enabled;
      this.writeTargetSnapshot(id, {
        id,
        state: shouldStartBuilt ? "built" : "pending",
        agent: null,
        action: null,
        progress: shouldStartBuilt ? 1 : 0,
        built: shouldStartBuilt,
        reviewed: false,
        reviewedBy: null,
        subStep: shouldStartBuilt ? 999 : 0,
      });
    }
  }

  public commitSectionTargets(sectionId: string) {
    const ids = this.sectionTargets.get(sectionId);
    if (!ids) return;
    for (const id of ids) {
      this.commitTarget(id);
    }
  }

  public commitAllTargets() {
    for (const id of this.targetSnapshots.keys()) {
      this.commitTarget(id);
    }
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

  public cancel(options?: { commitActiveSection?: boolean }) {
    const shouldCommit = options?.commitActiveSection ?? false;
    const prevSection = this.currentRunSectionId;

    this.activeRunToken++;
    this.currentRunSectionId = null;

    for (const t of this.pendingTimers) {
      window.clearTimeout(t);
    }
    this.pendingTimers.clear();

    // Resolve and drain any active rAF action tasks cleanly
    const pendingTasks = [...this.activeActions.values()];
    this.activeActions.clear();
    for (const task of pendingTasks) {
      this.clearRafDriven(task.targetEl);
      task.resolve(false);
    }

    this.clearAllRafDriven();
    this.clearAllOutlines();

    if (shouldCommit && prevSection) {
      this.commitSectionTargets(prevSection);
      this.completedSections.add(prevSection);
    }

    for (const s of this.states.values()) {
      s.active = false;
      s.action = "idle";
      s.status = "idle";
      s.targetSelector = null;
    }

    this.activeCount = 0;
    this.syncCursorDOM();
    this.emit();
  }

  public notifySectionExit(sectionId: string) {
    if (this.currentRunSectionId !== sectionId) return;
    this.cancel({ commitActiveSection: true });
    if (this.enabled) {
      this.parkAgents();
    }
  }

  public resetSection(sectionId: string) {
    this.completedSections.delete(sectionId);
    if (this.currentRunSectionId === sectionId) {
      this.cancel({ commitActiveSection: false });
    }
    const ids = this.sectionTargets.get(sectionId);
    if (ids) {
      this.resetTargets([...ids]);
    }
  }

  public async runSequence(seq: SectionSequence, force = false) {
    this.registerSection(seq);

    if (!this.enabled) {
      this.completedSections.add(seq.id);
      this.commitSectionTargets(seq.id);
      return;
    }

    if (!force && (this.completedSections.has(seq.id) || this.currentRunSectionId === seq.id)) {
      return;
    }

    if (this.currentRunSectionId !== null) {
      this.cancel({ commitActiveSection: this.currentRunSectionId !== seq.id });
    }

    if (force) {
      const ids = this.sectionTargets.get(seq.id);
      if (ids) {
        this.resetTargets([...ids]);
      }
    }

    const token = ++this.activeRunToken;
    this.currentRunSectionId = seq.id;
    this.activeSection = seq.id;
    this.emit();

    for (const step of seq.steps) {
      if (token !== this.activeRunToken) return;
      await this.executeStep(step, token);
    }

    if (token === this.activeRunToken) {
      this.commitSectionTargets(seq.id);
      this.completedSections.add(seq.id);
      this.currentRunSectionId = null;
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

    if (step.type === "move") {
      state.targetSelector = step.target;
      state.targetAnchor = step.anchor ?? "top-left";
      const hasVisibleTarget = this.updateMoveTargetFromSelector(state);
      if (!hasVisibleTarget) {
        return;
      }
      state.visible = true;
      state.active = true;
      state.action = "move";
      state.status = step.status ?? "moving";
      this.recomputeActiveCount(true);
      this.syncSingleCursorDOM(step.agent);
      this.startLoop();
      await this.sleep(step.duration ?? 480);
      return;
    }

    // Action steps: draw, type, select, reveal, review
    const targetId = normalizeTargetId(step.target);
    this.targetSelectors.set(targetId, step.target);

    const targetEl = this.resolveTargetElement(targetId);
    const prevSnapshot = this.targetSnapshots.get(targetId);
    const isReviewStep = step.type === "review";
    const keepReviewed = isReviewStep || Boolean(prevSnapshot?.reviewed);
    const stepCount = step.params?.count ?? 0;

    // Missing target: fast-commit cleanly without stalling or logging fake cursor tracking
    if (!targetEl) {
      this.setTargetState(targetId, {
        state: keepReviewed ? "reviewed" : "built",
        agent: step.agent,
        action: step.type,
        progress: 1,
        built: true,
        reviewed: keepReviewed,
        reviewedBy: isReviewStep ? step.agent : prevSnapshot?.reviewedBy ?? null,
        subStep: stepCount > 0 ? stepCount : 999,
      });
      return;
    }

    const rect = targetEl.getBoundingClientRect();

    // Offscreen target: fast-commit immediately instead of clamping cursor to viewport edges
    if (!isRectInViewport(rect, 120)) {
      this.setTargetState(targetId, {
        state: keepReviewed ? "reviewed" : "built",
        agent: step.agent,
        action: step.type,
        progress: 1,
        built: true,
        reviewed: keepReviewed,
        reviewedBy: isReviewStep ? step.agent : prevSnapshot?.reviewedBy ?? null,
        subStep: stepCount > 0 ? stepCount : 999,
      });
      return;
    }

    const mode = resolveActionMode(step.type, targetEl, step.params?.mode);
    const alreadyBuilt = isReviewStep ? true : Boolean(prevSnapshot?.built);
    const startPoint = this.computeActionPoint(
      targetEl,
      rect,
      step.type,
      mode,
      0,
      step.anchor ?? null
    );

    const dist = Math.hypot(startPoint.x - state.x, startPoint.y - state.y);
    const approachDuration = dist < 28 ? 0 : clamp(dist / 2.4, 65, 240);
    const duration = Math.max(120, step.duration ?? 520);

    state.visible = true;
    state.active = true;
    state.action = step.type;
    state.status = step.type;
    state.targetSelector = step.target;
    state.targetAnchor = step.anchor ?? "top-left";
    state.targetX = startPoint.x;
    state.targetY = startPoint.y;

    this.setTargetState(targetId, {
      state: "active",
      agent: step.agent,
      action: step.type,
      progress: alreadyBuilt ? 1 : 0,
      subStep: alreadyBuilt ? (prevSnapshot?.subStep ?? 999) : 0,
    });

    this.recomputeActiveCount(false);
    this.syncSingleCursorDOM(step.agent);
    this.pushLog(step.agent, step.type, step.message);

    // Run approach + perform inside the single centralized rAF loop
    const now = performance.now();
    const taskId = ++this.nextTaskId;

    const completed = await new Promise<boolean>((resolve) => {
      const task: ActiveActionTask = {
        taskId,
        token,
        agent: step.agent,
        action: step.type,
        mode,
        targetId,
        targetSelector: step.target,
        targetEl,
        anchor: step.anchor ?? null,
        phase: approachDuration > 0 ? "approach" : "perform",
        approachStart: now,
        approachDuration,
        performStart: now,
        duration,
        count: stepCount,
        subStep: alreadyBuilt ? (prevSnapshot?.subStep ?? 999) : 0,
        alreadyBuilt,
        lastNotifiedProgress: alreadyBuilt ? 1 : 0,
        resolve,
      };

      if (task.phase === "perform") {
        this.enterPerformPhase(task, now);
      }

      this.activeActions.set(taskId, task);
      this.startLoop();
    });

    if (!completed || token !== this.activeRunToken) return;

    this.finalizeActionTask(taskId, step.agent, step.type, targetId, targetEl, stepCount);
  }

  private enterPerformPhase(task: ActiveActionTask, now: number) {
    task.phase = "perform";
    task.performStart = now;

    if (!task.alreadyBuilt) {
      task.targetEl.dataset.buildDriven = "raf";
      task.targetEl.style.setProperty("--build-progress", "0");
      this.rafDrivenEls.add(task.targetEl);
    }

    // Only apply the generic fallback outline on untagged targets
    if (!task.targetEl.dataset.buildKind && task.action !== "review") {
      this.applyOutline(task.targetEl, AGENTS[task.agent].color);
    }
  }

  private finalizeActionTask(
    taskId: number,
    agent: AgentId,
    action: ConcreteBuildAction,
    targetId: string,
    targetEl: HTMLElement,
    stepCount: number
  ) {
    this.activeActions.delete(taskId);
    this.clearRafDriven(targetEl);

    if (!targetEl.dataset.buildKind && action !== "review") {
      this.releaseOutline(targetEl);
    }

    const latest = this.targetSnapshots.get(targetId);
    const isReviewStep = action === "review";
    const keepReviewed = isReviewStep || Boolean(latest?.reviewed);

    this.setTargetState(targetId, {
      state: keepReviewed ? "reviewed" : "built",
      agent,
      action,
      progress: 1,
      built: true,
      reviewed: keepReviewed,
      reviewedBy: isReviewStep ? agent : latest?.reviewedBy ?? null,
      subStep: stepCount > 0 ? stepCount : 999,
    });

    const state = this.states.get(agent);
    if (state && state.action === action && state.targetSelector === `#${targetId}`) {
      state.active = false;
      state.action = "idle";
      state.status = "idle";
      this.syncSingleCursorDOM(agent);
      this.recomputeActiveCount(true);
    } else if (state && state.action === action) {
      state.active = false;
      state.action = "idle";
      state.status = "idle";
      this.syncSingleCursorDOM(agent);
      this.recomputeActiveCount(true);
    }
  }

  private computeActionPoint(
    el: HTMLElement,
    rect: DOMRect,
    action: ConcreteBuildAction,
    mode: ActionStepMode,
    progress: number,
    anchor: CursorAnchor | null
  ): Point {
    const p = clamp01(progress);

    if (action === "draw") {
      if (mode === "stroke") {
        // Vertical stroke (e.g. Education timeline) vs horizontal pipeline stroke
        if (rect.height >= rect.width * 1.4) {
          return {
            x: rect.left + Math.min(14, rect.width * 0.5),
            y: rect.top + rect.height * p,
          };
        }
        return {
          x: rect.left + 12 + Math.max(0, rect.width - 24) * p,
          y: rect.top + rect.height * 0.5,
        };
      }

      // Perimeter walk synced 1:1 with the 4-edge CSS gradient animation
      if (p < 0.25) {
        const seg = p * 4;
        return { x: rect.left + rect.width * seg, y: rect.top };
      }
      if (p < 0.5) {
        const seg = (p - 0.25) * 4;
        return { x: rect.right, y: rect.top + rect.height * seg };
      }
      if (p < 0.75) {
        const seg = (p - 0.5) * 4;
        return { x: rect.right - rect.width * seg, y: rect.bottom };
      }
      const seg = (p - 0.75) * 4;
      return { x: rect.left, y: rect.bottom - rect.height * seg };
    }

    if (action === "type") {
      const lines = getTextLineRects(el);
      return sweepAcrossRects(lines, p, 0.62);
    }

    if (action === "select") {
      const highlights = getHighlightRects(el);
      return sweepAcrossRects(highlights, p, 0.55);
    }

    if (action === "reveal") {
      const padX = Math.min(20, rect.width * 0.08);
      const padY = Math.min(24, rect.height * 0.14);
      const x = rect.left + padX + Math.max(0, rect.width - padX * 2) * p;
      const y =
        rect.top +
        padY +
        Math.sin(p * Math.PI) * Math.min(36, rect.height * 0.16);
      return { x, y };
    }

    // review: scan toward top-right corner and land on the stamp position
    if (anchor === "top-left") {
      return {
        x: rect.left + 8 + Math.min(56, rect.width * 0.25) * (1 - p),
        y: rect.top + 8,
      };
    }
    const scanWidth = Math.min(88, Math.max(24, rect.width * 0.35));
    const endX = rect.right - 2;
    const endY = rect.top + 2;
    return {
      x: endX - scanWidth * (1 - p),
      y: endY,
    };
  }

  private commitTarget(id: string) {
    const el = this.resolveTargetElement(id);
    if (el) {
      this.clearRafDriven(el);
    }

    const prev = this.targetSnapshots.get(id);
    if (!prev) return;
    if (prev.state === "built" || prev.state === "reviewed") {
      if (prev.progress !== 1 || !prev.built) {
        this.writeTargetSnapshot(id, { ...prev, progress: 1, built: true });
      }
      return;
    }

    this.writeTargetSnapshot(id, {
      ...prev,
      state: prev.reviewed ? "reviewed" : "built",
      progress: 1,
      built: true,
      subStep: 999,
    });
  }

  private writeTargetSnapshot(id: string, snapshot: TargetBuildSnapshot) {
    this.targetSnapshots.set(id, snapshot);
    this.applyTargetDOM(id);

    const listeners = this.targetListeners.get(id);
    if (listeners) {
      for (const listener of listeners) {
        listener();
      }
    }
  }

  private resolveTargetElement(id: string): HTMLElement | null {
    const cached = this.targetEls.get(id);
    if (cached && cached.isConnected) return cached;
    if (typeof document === "undefined") return null;

    const byId = document.getElementById(id);
    if (byId) return byId;

    const selector = this.targetSelectors.get(id);
    if (selector) {
      return document.querySelector<HTMLElement>(selector);
    }
    return null;
  }

  private applyTargetDOM(id: string) {
    const el = this.resolveTargetElement(id);
    if (!el) return;

    const snapshot = this.targetSnapshots.get(id) ?? STATIC_BUILT_SNAPSHOT;
    el.dataset.buildState = snapshot.state;
    el.dataset.buildBuilt = snapshot.built ? "true" : "false";
    el.dataset.buildReviewed = snapshot.reviewed ? "true" : "false";
    el.style.setProperty("--build-progress", snapshot.progress.toFixed(3));
    el.style.setProperty("--build-substep", String(snapshot.subStep));

    if (snapshot.action) {
      el.dataset.buildAction = snapshot.action;
    } else {
      delete el.dataset.buildAction;
    }

    if (snapshot.agent) {
      el.dataset.buildAgent = snapshot.agent;
      el.style.setProperty("--build-agent-color", AGENTS[snapshot.agent].color);
    } else {
      delete el.dataset.buildAgent;
      el.style.removeProperty("--build-agent-color");
    }
  }

  private syncBuildModeDOM() {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.buildMode = this.enabled ? "live" : "static";
  }

  private clearRafDriven(el: HTMLElement) {
    delete el.dataset.buildDriven;
    this.rafDrivenEls.delete(el);
  }

  private clearAllRafDriven() {
    for (const el of this.rafDrivenEls) {
      delete el.dataset.buildDriven;
    }
    this.rafDrivenEls.clear();
  }

  private applyOutline(targetEl: HTMLElement, color: string) {
    const count = this.outlineCounts.get(targetEl) ?? 0;
    if (count === 0) {
      targetEl.dataset.agentOutline = "true";
    }
    targetEl.style.setProperty("--agent-outline-color", color);
    this.outlineCounts.set(targetEl, count + 1);
  }

  private releaseOutline(targetEl: HTMLElement) {
    const count = this.outlineCounts.get(targetEl) ?? 0;
    if (count <= 1) {
      this.outlineCounts.delete(targetEl);
      delete targetEl.dataset.agentOutline;
      targetEl.style.removeProperty("--agent-outline-color");
    } else {
      this.outlineCounts.set(targetEl, count - 1);
    }
  }

  private clearAllOutlines() {
    for (const el of this.outlineCounts.keys()) {
      delete el.dataset.agentOutline;
      el.style.removeProperty("--agent-outline-color");
    }
    this.outlineCounts.clear();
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
      s.targetAnchor = "top-left";
      s.targetX = Math.max(40, w * cfg.restOffset.x - 40);
      s.targetY = Math.max(80, h * cfg.restOffset.y);
    }
    this.syncCursorDOM();
    if (this.hasActiveWork()) {
      this.startLoop();
    }
  }

  private scheduleRecompute(isResize: boolean) {
    if (isResize) this.pendingResize = true;
    if (this.recomputeRafId !== null) return;

    this.recomputeRafId = window.requestAnimationFrame(() => {
      this.recomputeRafId = null;
      const includeIdle = this.pendingResize;
      this.pendingResize = false;
      this.recomputeTargets(includeIdle);
    });
  }

  private recomputeTargets(includeIdle: boolean) {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Active action tasks recompute their target rects directly inside startLoop().
    const busyAgents = new Set<AgentId>();
    for (const task of this.activeActions.values()) {
      busyAgents.add(task.agent);
    }

    for (const cfg of AGENT_LIST) {
      const s = this.states.get(cfg.id);
      if (!s || busyAgents.has(cfg.id)) continue;

      if (s.targetSelector) {
        const visible = this.updateMoveTargetFromSelector(s);
        if (!visible) {
          // Stop pinning offscreen move targets to screen edges: drift back to rest rail
          s.targetSelector = null;
          s.targetX = Math.max(40, w * cfg.restOffset.x - 40);
          s.targetY = Math.max(80, h * cfg.restOffset.y);
        }
      } else if (includeIdle) {
        s.targetX = Math.max(40, w * cfg.restOffset.x - 40);
        s.targetY = Math.max(80, h * cfg.restOffset.y);
        if (!s.visible) {
          s.x = s.targetX;
          s.y = s.targetY;
          this.applyCursorTransform(cfg.id, s.x, s.y);
        }
      }
    }

    if (this.hasActiveWork()) {
      this.startLoop();
    }
  }

  private updateMoveTargetFromSelector(state: AgentRuntimeState): boolean {
    if (!state.targetSelector) return false;
    const el = this.resolveTargetElement(normalizeTargetId(state.targetSelector));
    if (!el) return false;
    const rect = el.getBoundingClientRect();

    if (!isRectInViewport(rect, 120)) {
      return false;
    }

    let x = rect.left + 12;
    let y = rect.top + 12;

    if (state.targetAnchor === "center") {
      x = rect.left + rect.width * 0.5;
      y = rect.top + rect.height * 0.5;
    } else if (state.targetAnchor === "right") {
      x = rect.right - 16;
      y = rect.top + rect.height * 0.5;
    } else if (state.targetAnchor === "bottom-right") {
      x = rect.right - 12;
      y = rect.bottom - 12;
    }

    state.targetX = clamp(x, 4, window.innerWidth - 10);
    state.targetY = clamp(y, 4, window.innerHeight - 10);
    return true;
  }

  private hasActiveMotion(): boolean {
    for (const s of this.states.values()) {
      if (!s.visible) continue;
      const dx = Math.abs(s.targetX - s.x);
      const dy = Math.abs(s.targetY - s.y);
      if (dx > 0.4 || dy > 0.4) return true;
    }
    return false;
  }

  private hasActiveWork(): boolean {
    return this.activeActions.size > 0 || this.hasActiveMotion();
  }

  private startLoop() {
    if (this.isRunning || this.isTabHidden || !this.enabled) return;
    this.isRunning = true;
    this.lastFrameTime = performance.now();

    const tick = (now: number) => {
      if (this.isTabHidden || !this.enabled) {
        this.stopLoop();
        return;
      }

      const prev = this.lastFrameTime ?? now;
      this.lastFrameTime = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));

      const busyAgents = new Set<AgentId>();
      const finishedTasks: ActiveActionTask[] = [];
      let stillActive = false;

      // 1. Advance active construction action tasks
      for (const task of this.activeActions.values()) {
        if (task.token !== this.activeRunToken) {
          finishedTasks.push(task);
          continue;
        }

        const s = this.states.get(task.agent);
        if (!s) {
          finishedTasks.push(task);
          continue;
        }

        busyAgents.add(task.agent);
        stillActive = true;

        if (!task.targetEl.isConnected) {
          finishedTasks.push(task);
          continue;
        }

        const rect = task.targetEl.getBoundingClientRect();
        if (!isRectInViewport(rect, 160)) {
          finishedTasks.push(task);
          continue;
        }

        if (task.phase === "approach") {
          const startPoint = this.computeActionPoint(
            task.targetEl,
            rect,
            task.action,
            task.mode,
            0,
            task.anchor
          );
          s.targetX = startPoint.x;
          s.targetY = startPoint.y;

          const dx = s.targetX - s.x;
          const dy = s.targetY - s.y;
          const alpha = 1 - Math.exp(-Math.max(AGENTS[task.agent].speed * 1.9, 0.22) * 60 * dt);
          s.x += dx * alpha;
          s.y += dy * alpha;
          this.applyCursorTransform(task.agent, s.x, s.y);

          const dist = Math.hypot(s.targetX - s.x, s.targetY - s.y);
          if (now - task.approachStart >= task.approachDuration || dist <= 3) {
            s.x = s.targetX;
            s.y = s.targetY;
            this.applyCursorTransform(task.agent, s.x, s.y);
            this.enterPerformPhase(task, now);
          }
          continue;
        }

        // Perform phase
        const rawT = clamp01((now - task.performStart) / task.duration);
        const easedProgress = computeActionProgress(task.action, task.mode, rawT);
        const point = this.computeActionPoint(
          task.targetEl,
          rect,
          task.action,
          task.mode,
          easedProgress,
          task.anchor
        );

        s.targetX = point.x;
        s.targetY = point.y;

        if (rawT >= 1) {
          s.x = point.x;
          s.y = point.y;
        } else {
          const follow = 1 - Math.exp(-0.55 * 60 * dt);
          s.x += (point.x - s.x) * follow;
          s.y += (point.y - s.y) * follow;
        }
        this.applyCursorTransform(task.agent, s.x, s.y);

        // Direct DOM CSS custom property write (zero React overhead for pure CSS targets)
        if (!task.alreadyBuilt) {
          task.targetEl.style.setProperty("--build-progress", easedProgress.toFixed(3));
        }

        // Staggered child unlock counter
        let subStepChanged = false;
        if (!task.alreadyBuilt && task.count > 0) {
          const nextSubStep = Math.min(task.count, Math.ceil(easedProgress * task.count));
          if (nextSubStep !== task.subStep) {
            task.subStep = nextSubStep;
            task.targetEl.style.setProperty("--build-substep", String(nextSubStep));
            subStepChanged = true;
          }
        }

        // Notify React subscribers only when someone is subscribed to this specific target
        const listeners = this.targetListeners.get(task.targetId);
        if (
          listeners &&
          listeners.size > 0 &&
          !task.alreadyBuilt &&
          (subStepChanged ||
            Math.abs(easedProgress - task.lastNotifiedProgress) >= 0.016 ||
            rawT >= 1)
        ) {
          task.lastNotifiedProgress = easedProgress;
          const prev = this.targetSnapshots.get(task.targetId);
          this.targetSnapshots.set(task.targetId, {
            id: task.targetId,
            state: prev?.state ?? "active",
            agent: task.agent,
            action: task.action,
            progress: easedProgress,
            built: prev?.built ?? false,
            reviewed: prev?.reviewed ?? false,
            reviewedBy: prev?.reviewedBy ?? null,
            subStep: task.count > 0 ? task.subStep : prev?.subStep ?? 0,
          });
          for (const listener of listeners) {
            listener();
          }
        }

        if (rawT >= 1) {
          finishedTasks.push(task);
        }
      }

      // 2. Interpolate non-action agents (move steps & idle parking)
      for (const cfg of AGENT_LIST) {
        if (busyAgents.has(cfg.id)) continue;
        const s = this.states.get(cfg.id);
        if (!s || !s.visible) continue;

        const dx = s.targetX - s.x;
        const dy = s.targetY - s.y;

        if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
          const alpha = 1 - Math.exp(-cfg.speed * 60 * dt);
          s.x += dx * alpha;
          s.y += dy * alpha;
          stillActive = true;
          this.applyCursorTransform(cfg.id, s.x, s.y);
        } else if (dx !== 0 || dy !== 0) {
          s.x = s.targetX;
          s.y = s.targetY;
          this.applyCursorTransform(cfg.id, s.x, s.y);
        }
      }

      // 3. Resolve completed or offscreen-committed tasks after iteration
      for (const task of finishedTasks) {
        if (!this.activeActions.has(task.taskId)) continue;
        this.activeActions.delete(task.taskId);
        task.resolve(task.token === this.activeRunToken);
      }

      if (stillActive || this.activeActions.size > 0) {
        this.rafId = window.requestAnimationFrame(tick);
      } else {
        this.stopLoop();
      }
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  private applyCursorTransform(id: AgentId, x: number, y: number) {
    const el = this.cursorEls.get(id);
    if (el) {
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }

    const labelEl = this.labelEls.get(id);
    if (labelEl && typeof window !== "undefined") {
      const shouldFlip = x > window.innerWidth - 118;
      if (shouldFlip !== (this.labelFlipped.get(id) ?? false)) {
        this.labelFlipped.set(id, shouldFlip);
        labelEl.style.transform = shouldFlip ? "translateX(calc(-100% - 14px))" : "";
      }
    }
  }

  private stopLoop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.isRunning = false;
    this.lastFrameTime = null;
  }

  private syncSingleCursorDOM(id: AgentId) {
    const s = this.states.get(id);
    if (!s) return;

    const el = this.cursorEls.get(id);
    if (el) {
      el.style.opacity = s.visible ? (s.active ? "1" : "0.42") : "0";
    }
    const statusEl = this.statusEls.get(id);
    if (statusEl) {
      statusEl.textContent = s.active ? s.status : "";
    }
    const labelEl = this.labelEls.get(id);
    if (labelEl) {
      labelEl.style.borderColor = s.active ? AGENTS[id].color : "rgba(255,255,255,0.12)";
    }
  }

  private syncCursorDOM() {
    for (const cfg of AGENT_LIST) {
      this.syncSingleCursorDOM(cfg.id);
    }
  }

  private recomputeActiveCount(shouldEmit = true) {
    let count = 0;
    for (const s of this.states.values()) {
      if (s.active) count++;
    }
    this.activeCount = count;
    if (shouldEmit) {
      this.emit();
    }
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