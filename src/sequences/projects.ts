import type { SectionSequence } from "../agents/types";

export const projectsSequence: SectionSequence = {
  id: "projects",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#project-vidquery-rag",
      message: "Framing VidQuery-RAG showcase",
      duration: 480,
      params: { mode: "perimeter" },
    },
    {
      type: "draw",
      agent: "backend",
      target: "#pipeline-vidquery-rag",
      message: "Building 6-stage RAG pipeline SVG",
      duration: 840,
      params: { mode: "stroke", count: 6 },
    },
    {
      type: "draw",
      agent: "architect",
      target: "#project-routewise",
      message: "Framing RouteWise showcase",
      duration: 480,
      params: { mode: "perimeter" },
    },
    {
      type: "draw",
      agent: "backend",
      target: "#pipeline-routewise",
      message: "Building RouteWise routing graph",
      duration: 920,
      params: { mode: "stroke", count: 6 },
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#project-routewise",
      message: "Verified repo links & status badges",
      duration: 440,
      params: { mode: "stamp" },
    },
  ],
};