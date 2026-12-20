export type AgentId = "architect" | "frontend" | "backend" | "researcher" | "reviewer";

export interface AgentConfig {
  id: AgentId;
  name: string;
  role: string;
  color: string;
  speed: number; // lerp stiffness factor (higher = faster)
  restOffset: { x: number; y: number }; // percentage of viewport for idle park
}

export const AGENTS: Record<AgentId, AgentConfig> = {
  architect: {
    id: "architect",
    name: "ARCHITECT",
    role: "Layout & Structure",
    color: "#3b82f6",
    speed: 0.11,
    restOffset: { x: 0.92, y: 0.22 },
  },
  frontend: {
    id: "frontend",
    name: "FRONTEND",
    role: "UI & Typography",
    color: "#8b5cf6",
    speed: 0.13,
    restOffset: { x: 0.94, y: 0.36 },
  },
  backend: {
    id: "backend",
    name: "BACKEND",
    role: "Systems & Diagrams",
    color: "#22c55e",
    speed: 0.10,
    restOffset: { x: 0.93, y: 0.50 },
  },
  researcher: {
    id: "researcher",
    name: "RESEARCHER",
    role: "Data & Highlights",
    color: "#06b6d4",
    speed: 0.12,
    restOffset: { x: 0.95, y: 0.64 },
  },
  reviewer: {
    id: "reviewer",
    name: "REVIEWER",
    role: "Polish & Verification",
    color: "#f97316",
    speed: 0.14,
    restOffset: { x: 0.92, y: 0.78 },
  },
};

export const AGENT_LIST: AgentConfig[] = [
  AGENTS.architect,
  AGENTS.frontend,
  AGENTS.backend,
  AGENTS.researcher,
  AGENTS.reviewer,
];
