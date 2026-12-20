import type { SectionSequence } from "../agents/types";

export const educationSequence: SectionSequence = {
  id: "education",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#education-timeline",
      message: "Drawing vertical education timeline",
      duration: 520,
    },
    {
      type: "type",
      agent: "frontend",
      target: "#edu-nit-raipur",
      message: "Populating NIT Raipur (MCA)",
      duration: 420,
    },
    {
      type: "type",
      agent: "frontend",
      target: "#edu-jecrc",
      message: "Populating JECRC University (BCA)",
      duration: 420,
    },
  ],
};
