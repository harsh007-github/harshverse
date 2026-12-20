import type { SectionSequence } from "../agents/types";

export const aboutSequence: SectionSequence = {
  id: "about",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#about-panel",
      message: "Framing README workspace pane",
      duration: 450,
    },
    {
      type: "select",
      agent: "researcher",
      target: "#about-highlights",
      message: "Annotating core profile facts",
      duration: 520,
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#about-panel",
      message: "Verified facts against source",
      duration: 420,
    },
  ],
};
