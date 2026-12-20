import type { SectionSequence } from "../agents/types";

export const achievementsSequence: SectionSequence = {
  id: "achievements",
  steps: [
    {
      type: "select",
      agent: "researcher",
      target: "#ach-leetcode",
      message: "Verifying LeetCode 1797 (Top 8.4%)",
      duration: 480,
    },
    {
      type: "reveal",
      agent: "frontend",
      target: "#achievements-grid",
      message: "Rendering scoreboard counters",
      duration: 480,
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#ach-nimcet",
      message: "Confirmed NIMCET 2025 AIR 537",
      duration: 420,
    },
  ],
};
