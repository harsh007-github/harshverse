import type { SectionSequence } from "../agents/types";

export const educationSequence: SectionSequence = {
  id: "education",
  steps: [
    {
      type: "draw",
      agent: "architect",
      target: "#education-timeline",
      message: "Drawing vertical education timeline",
      duration: 640,
      params: { mode: "stroke" },
    },
    {
      type: "type",
      agent: "frontend",
      target: "#edu-nit-raipur",
      message: "Populating NIT Raipur (MCA)",
      duration: 520,
      params: { mode: "sweep" },
    },
    {
      type: "type",
      agent: "frontend",
      target: "#edu-jecrc",
      message: "Populating JECRC University (BCA)",
      duration: 520,
      params: { mode: "sweep" },
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#edu-nit-raipur",
      message: "Verified academic credentials",
      duration: 380,
      params: { mode: "stamp" },
    },
  ],
};