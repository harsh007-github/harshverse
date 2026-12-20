import type { SectionSequence } from "../agents/types";

export const leadershipSequence: SectionSequence = {
  id: "leadership",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#leadership-board",
      message: "Laying out leadership changelog",
      duration: 460,
    },
    {
      type: "reveal",
      agent: "researcher",
      target: "#lead-placement-coordinator",
      message: "Documenting T&P Cell responsibilities",
      duration: 460,
    },
  ],
};
