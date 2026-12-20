import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AgentController } from "./AgentController";
import type { AgentLogEntry } from "./types";

interface AgentEngineContextValue {
  controller: AgentController;
  cursorsEnabled: boolean;
  prefersReducedMotion: boolean;
}

interface AgentTelemetryContextValue {
  logs: AgentLogEntry[];
  activeSection: string;
  activeCount: number;
}

interface AgentContextValue extends AgentEngineContextValue, AgentTelemetryContextValue {}

const AgentEngineContext = createContext<AgentEngineContextValue | null>(null);
const AgentTelemetryContext = createContext<AgentTelemetryContextValue | null>(null);

function getInitialReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getInitialTouchOrMobile(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
}

export function AgentProvider({ children }: { children: ReactNode }) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(getInitialReducedMotion);
  const [isTouchOrMobile, setIsTouchOrMobile] = useState<boolean>(getInitialTouchOrMobile);

  const cursorsEnabled = !prefersReducedMotion && !isTouchOrMobile;

  const controllerRef = useRef<AgentController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new AgentController(cursorsEnabled);
  }
  const controller = controllerRef.current;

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

  useLayoutEffect(() => {
    controller.setEnabled(cursorsEnabled);
  }, [controller, cursorsEnabled]);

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

  const engineValue = useMemo<AgentEngineContextValue>(
    () => ({
      controller,
      cursorsEnabled,
      prefersReducedMotion,
    }),
    [controller, cursorsEnabled, prefersReducedMotion]
  );

  const telemetryValue = useMemo<AgentTelemetryContextValue>(
    () => ({
      logs,
      activeSection,
      activeCount,
    }),
    [logs, activeSection, activeCount]
  );

  return (
    <AgentEngineContext.Provider value={engineValue}>
      <AgentTelemetryContext.Provider value={telemetryValue}>
        {children}
      </AgentTelemetryContext.Provider>
    </AgentEngineContext.Provider>
  );
}

export function useAgentEngine(): AgentEngineContextValue {
  const ctx = useContext(AgentEngineContext);
  if (!ctx) throw new Error("useAgentEngine must be used within AgentProvider");
  return ctx;
}

export function useAgentTelemetry(): AgentTelemetryContextValue {
  const ctx = useContext(AgentTelemetryContext);
  if (!ctx) throw new Error("useAgentTelemetry must be used within AgentProvider");
  return ctx;
}

export function useAgent(): AgentContextValue {
  const engine = useAgentEngine();
  const telemetry = useAgentTelemetry();
  return useMemo(() => ({ ...engine, ...telemetry }), [engine, telemetry]);
}