import type { SectionSequence } from "../agents/types";

export const achievementsSequence: SectionSequence = {
  id: "achievements",
  steps: [
    {
      type: "reveal",
      agent: "frontend",
      target: "#achievements-grid",
      message: "Rendering scoreboard counters & rating scales",
      duration: 760,
      params: { mode: "stagger", count: 4 },
    },
    {
      type: "parallel",
      steps: [
        {
          type: "select",
          agent: "researcher",
          target: "#ach-leetcode",
          message: "Verifying LeetCode 1797 (Top 8.4%)",
          duration: 420,
          params: { mode: "sweep" },
        },
        {
          type: "select",
          agent: "researcher",
          target: "#ach-codechef",
          message: "Verifying CodeChef 1437 (2-Star)",
          duration: 380,
          params: { mode: "sweep" },
        },
        {
          type: "select",
          agent: "researcher",
          target: "#ach-codeforces",
          message: "Verifying Codeforces 1037",
          duration: 380,
          params: { mode: "sweep" },
        },
      ],
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#ach-nimcet",
      message: "Confirmed NIMCET 2025 AIR 537",
      duration: 440,
      params: { mode: "stamp" },
    },
  ],
};