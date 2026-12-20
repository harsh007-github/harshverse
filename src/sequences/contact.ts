import type { SectionSequence } from "../agents/types";

export const contactSequence: SectionSequence = {
  id: "contact",
  steps: [
    {
      type: "parallel",
      steps: [
        {
          type: "move",
          agent: "architect",
          target: "#contact-card",
          anchor: "top-left",
          status: "signing off",
          duration: 400,
        },
        {
          type: "move",
          agent: "frontend",
          target: "#contact-card",
          anchor: "right",
          status: "signing off",
          duration: 400,
        },
        {
          type: "move",
          agent: "backend",
          target: "#contact-card",
          anchor: "bottom-right",
          status: "signing off",
          duration: 400,
        },
        {
          type: "move",
          agent: "researcher",
          target: "#contact-links",
          anchor: "center",
          status: "verified",
          duration: 400,
        },
      ],
    },
    {
      type: "review",
      agent: "reviewer",
      target: "#closing-signature",
      message: "All agents signed off · Exhaust all the possibilities.",
      duration: 600,
    },
  ],
};
