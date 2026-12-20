import type { SectionSequence } from "../agents/types";

export const leadershipSequence: SectionSequence = {
  id: "leadership",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#leadership-frame",
      message: "Framing leadership changelog board",
      duration: 460,
      params: { mode: "perimeter" },
    },
    {
      type: "reveal",
      agent: "researcher",
      target: "#lead-placement-coordinator",
      message: "Documenting T&P Cell responsibilities",
      duration: 540,
      params: { mode: "stagger", count: 3 },
    },
    {
      type: "reveal",
      agent: "researcher",
      target: "#lead-sports",
      message: "Documenting athletics & sports",
      duration: 460,
      params: { mode: "stagger", count: 2 },
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#lead-placement-coordinator",
      message: "Verified leadership entry",
      duration: 380,
      params: { mode: "stamp" },
    },
  ],
};