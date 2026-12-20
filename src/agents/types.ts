import type { AgentId } from "./agents.config";

export type AgentAction =
  | "idle"
  | "move"
  | "draw"
  | "type"
  | "select"
  | "reveal"
  | "review";

export interface AgentLogEntry {
  id: number;
  agent: AgentId;
  action: AgentAction;
  message: string;
  timestamp: string;
}

export interface AgentRuntimeState {
  id: AgentId;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  targetSelector: string | null;
  targetAnchor: "top-left" | "center" | "right" | "bottom-right";
  action: AgentAction;
  status: string;
  visible: boolean;
  active: boolean;
}

export type SequenceStep =
  | {
      type: "move";
      agent: AgentId;
      target: string;
      anchor?: "top-left" | "center" | "right" | "bottom-right";
      status?: string;
      duration?: number;
    }
  | {
      type: "draw" | "type" | "select" | "reveal" | "review";
      agent: AgentId;
      target: string;
      message: string;
      duration?: number;
    }
  | {
      type: "wait";
      duration: number;
    }
  | {
      type: "parallel";
      steps: SequenceStep[];
    };

export interface SectionSequence {
  id: string;
  steps: SequenceStep[];
}
