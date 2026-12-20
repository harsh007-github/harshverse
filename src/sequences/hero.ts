import type { SectionSequence } from "../agents/types";

export const heroSequence: SectionSequence = {
  id: "hero",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#hero-frame",
      message: "Drawing hero layout frame",
      duration: 500,
    },
    {
      type: "parallel",
      steps: [
        {
          type: "type",
          agent: "frontend",
          target: "#hero-name",
          message: "Rendering display typography",
          duration: 600,
        },
        {
          type: "select",
          agent: "researcher",
          target: "#hero-tagline",
          message: "Highlighting title & tagline",
          duration: 550,
        },
      ],
    },
    {
      type: "reveal",
      agent: "backend",
      target: "#hero-actions",
      message: "Wiring CTAs & external links",
      duration: 480,
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#hero-badge",
      message: "Hero pass complete · approved",
      duration: 480,
    },
  ],
};
