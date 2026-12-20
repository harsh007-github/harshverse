import type { SectionSequence } from "../agents/types";

export const heroSequence: SectionSequence = {
  id: "hero",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#hero-frame",
      message: "Drawing hero layout frame",
      duration: 620,
      params: { mode: "perimeter" },
    },
    {
      type: "parallel",
      steps: [
        {
          type: "type",
          agent: "frontend",
          target: "#hero-name",
          message: "Typing display heading",
          duration: 720,
          params: { mode: "sweep" },
        },
        {
          type: "select",
          agent: "researcher",
          target: "#hero-tagline",
          message: "Highlighting title & engineering profile",
          duration: 660,
          params: { mode: "sweep" },
        },
      ],
    },
    {
      type: "reveal",
      agent: "backend",
      target: "#hero-actions",
      message: "Wiring CTAs & external links",
      duration: 500,
      params: { mode: "stagger", count: 5 },
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#hero-badge",
      message: "Hero pass complete · approved",
      duration: 460,
      params: { mode: "stamp" },
    },
  ],
};