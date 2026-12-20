import type { SectionSequence } from "../agents/types";

export const aboutSequence: SectionSequence = {
  id: "about",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#about-panel",
      message: "Framing README workspace pane",
      duration: 500,
      params: { mode: "perimeter" },
    },
    {
      type: "type",
      agent: "frontend",
      target: "#about-readme-heading",
      message: "Typing README heading",
      duration: 400,
      params: { mode: "sweep" },
    },
    {
      type: "select",
      agent: "researcher",
      target: "#about-readme",
      message: "Highlighting key profile statements",
      duration: 760,
      params: { mode: "sweep", count: 3 },
    },
    {
      type: "reveal",
      agent: "researcher",
      target: "#about-highlights",
      message: "Populating core profile facts",
      duration: 540,
      params: { mode: "stagger", count: 4 },
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#about-panel",
      message: "Verified facts against source",
      duration: 420,
      params: { mode: "stamp" },
    },
  ],
};