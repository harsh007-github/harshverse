import type { SectionSequence } from "../agents/types";

export const skillsSequence: SectionSequence = {
  id: "skills",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#skills-grid",
      message: "Organizing 6 skill clusters",
      duration: 500,
    },
    {
      type: "reveal",
      agent: "backend",
      target: "#skill-node-ai",
      message: "Linking AI & Retrieval ↔ Web / Data",
      duration: 480,
    },
    {
      type: "select",
      agent: "researcher",
      target: "#skill-node-languages",
      message: "Indexing languages & CS core",
      duration: 450,
    },
  ],
};
