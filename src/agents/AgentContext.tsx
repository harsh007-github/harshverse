import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AgentController } from "./AgentController";
import type { AgentLogEntry } from "./types";

interface AgentContextValue {
  controller: AgentController;
  logs: AgentLogEntry[];
  activeSection: string;
  activeCount: number;
  cursorsEnabled: boolean;
  prefersReducedMotion: boolean;
}

const AgentContext = createContext<AgentContextValue | null>(null);

export function AgentProvider({ children }: { children: ReactNode }) {
  const controllerRef = useRef<AgentController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new AgentController();
  }
  const controller = controllerRef.current;

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isTouchOrMobile, setIsTouchOrMobile] = useState(false);
  const [logs, setLogs] = useState<AgentLogEntry[]>([]);
  const [activeSection, setActiveSection] = useState("hero");
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqCoarse = window.matchMedia("(pointer: coarse)");
    const updateMedia = () => {
      setPrefersReducedMotion(mqReduce.matches);
      setIsTouchOrMobile(mqCoarse.matches || window.innerWidth < 768);
    };
    updateMedia();
    mqReduce.addEventListener("change", updateMedia);
    mqCoarse.addEventListener("change", updateMedia);
    window.addEventListener("resize", updateMedia, { passive: true });
    return () => {
      mqReduce.removeEventListener("change", updateMedia);
      mqCoarse.removeEventListener("change", updateMedia);
      window.removeEventListener("resize", updateMedia);
    };
  }, []);

  const cursorsEnabled = !prefersReducedMotion && !isTouchOrMobile;

  useEffect(() => {
    controller.mount();
    const unsub = controller.subscribe(() => {
      setLogs(controller.getLogs());
      setActiveSection(controller.getActiveSection());
      setActiveCount(controller.getActiveCount());
    });
    return () => {
      unsub();
      controller.unmount();
    };
  }, [controller]);

  useEffect(() => {
    controller.setEnabled(cursorsEnabled);
  }, [controller, cursorsEnabled]);

  const value = useMemo<AgentContextValue>(
    () => ({
      controller,
      logs,
      activeSection,
      activeCount,
      cursorsEnabled,
      prefersReducedMotion,
    }),
    [controller, logs, activeSection, activeCount, cursorsEnabled, prefersReducedMotion]
  );

  return <AgentContext.Provider value={value}>{children}</AgentContext.Provider>;
}

export function useAgent() {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error("useAgent must be used within AgentProvider");
  return ctx;
}
