import type { SectionSequence } from "../agents/types";

export const contactSequence: SectionSequence = {
  id: "contact",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#contact-card",
      message: "Framing contact workspace card",
      duration: 520,
      params: { mode: "perimeter" },
    },
    {
      type: "reveal",
      agent: "backend",
      target: "#contact-links",
      message: "Wiring email copy & social channels",
      duration: 520,
      params: { mode: "stagger", count: 5 },
    },
    {
      type: "type",
      agent: "frontend",
      target: "#closing-signature",
      message: "Typing closing signature",
      duration: 720,
      params: { mode: "sweep" },
    },
    {
      type: "parallel",
      steps: [
        {
          type: "reveal",
          agent: "architect",
          target: "#signoff-architect",
          message: "ARCHITECT signed off",
          duration: 340,
          params: { mode: "stagger", count: 1 },
        },
        {
          type: "reveal",
          agent: "frontend",
          target: "#signoff-frontend",
          message: "FRONTEND signed off",
          duration: 340,
          params: { mode: "stagger", count: 1 },
        },
        {
          type: "reveal",
          agent: "backend",
          target: "#signoff-backend",
          message: "BACKEND signed off",
          duration: 340,
          params: { mode: "stagger", count: 1 },
        },
        {
          type: "reveal",
          agent: "researcher",
          target: "#signoff-researcher",
          message: "RESEARCHER signed off",
          duration: 340,
          params: { mode: "stagger", count: 1 },
        },
      ],
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#closing-signature",
      message: "All agents signed off · Exhaust all the possibilities.",
      duration: 420,
      params: { mode: "stamp" },
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#signoff-reviewer",
      message: "REVIEWER approved final build",
      duration: 320,
      params: { mode: "stamp" },
    },
  ],
};