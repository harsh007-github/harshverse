import type { AgentId } from "./agents.config";

export type AgentAction =
  | "idle"
  | "move"
  | "draw"
  | "type"
  | "select"
  | "reveal"
  | "review";

export type TargetBuildState = "pending" | "active" | "built" | "reviewed";

export type CursorAnchor = "top-left" | "center" | "right" | "bottom-right";

export type ActionStepMode = "perimeter" | "stroke" | "sweep" | "stagger" | "stamp";

export interface ActionStepParams {
  mode?: ActionStepMode;
  /** Number of child stages to advance during a reveal step */
  count?: number;
  /** Stagger interval hint (ms) for multi-child reveals */
  staggerMs?: number;
  /** Whether the cursor sweeps horizontally or traces the element */
  sweep?: boolean;
}

export interface TargetBuildSnapshot {
  id: string;
  state: TargetBuildState;
  agent: AgentId | null;
  action: AgentAction | null;
  /** Normalized construction progress in [0, 1] */
  progress: number;
  /** True once a target has completed its first build or been committed */
  built: boolean;
  /** Persistent approval state set by reviewer steps */
  reviewed: boolean;
  reviewedBy: AgentId | null;
  /** Monotonic stage index used for staggered child reveals */
  subStep: number;
}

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
  targetAnchor: CursorAnchor;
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
      anchor?: CursorAnchor;
      status?: string;
      duration?: number;
    }
  | {
      type: "draw" | "type" | "select" | "reveal" | "review";
      agent: AgentId;
      target: string;
      message: string;
      anchor?: CursorAnchor;
      duration?: number;
      params?: ActionStepParams;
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
  /** Optional explicit list of targets owned by this section (auto-collected from action steps if omitted) */
  targets?: string[];
  steps: SequenceStep[];
}