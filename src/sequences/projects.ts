import type { SectionSequence } from "../agents/types";

export const projectsSequence: SectionSequence = {
  id: "projects",
  steps: [
    {
      type: "draw",
      agent: "frontend",
      target: "#project-vidquery-rag",
      message: "Composing VidQuery-RAG showcase",
      duration: 460,
    },
    {
      type: "draw",
      agent: "backend",
      target: "#pipeline-vidquery-rag",
      message: "Assembling 6-stage RAG pipeline SVG",
      duration: 560,
    },
    {
      type: "draw",
      agent: "backend",
      target: "#pipeline-routewise",
      message: "Assembling RouteWise routing graph",
      duration: 560,
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#project-routewise",
      message: "Verified repo links & status badges",
      duration: 460,
    },
  ],
};
