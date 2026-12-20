import type { SectionSequence } from "../agents/types";

export const skillsSequence: SectionSequence = {
  id: "skills",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#skills-frame",
      message: "Framing technical ecosystem layout",
      duration: 480,
      params: { mode: "perimeter" },
    },
    {
      type: "reveal",
      agent: "backend",
      target: "#skills-grid",
      message: "Assembling 6 interconnected skill domains",
      duration: 680,
      params: { mode: "stagger", count: 6 },
    },
    {
      type: "draw",
      agent: "backend",
      target: "#skills-connections",
      message: "Connecting domain dependency graph",
      duration: 560,
      params: { mode: "stroke" },
    },
    {
      type: "parallel",
      steps: [
        {
          type: "select",
          agent: "researcher",
          target: "#skill-node-languages",
          message: "Indexing languages & CS core",
          duration: 420,
          params: { mode: "sweep" },
        },
        {
          type: "select",
          agent: "researcher",
          target: "#skill-node-ai",
          message: "Linking AI & Retrieval ↔ Web / Data",
          duration: 440,
          params: { mode: "sweep" },
        },
      ],
    },
  ],
};