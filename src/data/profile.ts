export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  period: string;
  scoreLabel: string;
  scoreValue: string;
  location: string;
}

export interface LeadershipEntry {
  id: string;
  role: string;
  organization: string;
  tag: string;
  highlights: string[];
}

export const profile = {
  name: "Harsh Khandelwal",
  titleLine: "Software Developer | AI & Backend Engineering | Competitive Programmer",
  tagline: "Building intelligent systems, solving complex problems, and turning ideas into working software.",
  location: "Jaipur, Rajasthan, India",
  heroIntro:
    "MCA student at NIT Raipur focused on AI-powered backend systems, retrieval pipelines, and full-stack software engineering. Active competitive programmer with strong fundamentals in data structures, algorithms, and core computer science.",
  closingLine: "Exhaust all the possibilities.",
  about: {
    summary:
      "MCA student at the National Institute of Technology, Raipur with strong computer science fundamentals and a focus on software engineering and AI-powered systems.",
    highlights: [
      {
        key: "education",
        label: "Current Program",
        value: "MCA @ NIT Raipur (2025–2028, CPI: 9.0)",
      },
      {
        key: "focus",
        label: "Core Focus",
        value: "AI & Backend Engineering, Retrieval Systems, Agentic Workflows",
      },
      {
        key: "engineering",
        label: "Full-Stack Experience",
        value: "FastAPI, React, SQLite, MongoDB, REST APIs, Async Ingestion",
      },
      {
        key: "problem_solving",
        label: "Competitive Programming",
        value: "LeetCode 1797 (Top 8.4%, 700+ solved) · CodeChef 2★ · Codeforces",
      },
    ],
    readmeLines: [
      { text: "# Harsh Khandelwal", kind: "heading" as const },
      { text: "", kind: "blank" as const },
      {
        text: "MCA student at NIT Raipur with strong CS fundamentals and a deep interest in software engineering and AI-powered systems.",
        kind: "text" as const,
        highlight: "strong CS fundamentals",
      },
      {
        text: "I build full-stack applications and practical backend workflows centered on retrieval systems (RAG) and stateful agentic orchestration.",
        kind: "text" as const,
        highlight: "retrieval systems (RAG) and stateful agentic orchestration",
      },
      {
        text: "Outside of building systems, I sharpen problem-solving through competitive programming across LeetCode, CodeChef, and Codeforces.",
        kind: "text" as const,
        highlight: "competitive programming",
      },
    ],
  },
  education: [
    {
      id: "nit-raipur",
      institution: "National Institute of Technology, Raipur",
      degree: "Master of Computer Applications (MCA)",
      period: "2025–2028",
      scoreLabel: "CPI",
      scoreValue: "9.0",
      location: "Raipur, Chhattisgarh",
    },
    {
      id: "jecrc",
      institution: "JECRC University",
      degree: "Bachelor of Computer Applications (BCA)",
      period: "2022–2025",
      scoreLabel: "CGPA",
      scoreValue: "8.2",
      location: "Jaipur, Rajasthan",
    },
  ] satisfies EducationEntry[],
  leadership: [
    {
      id: "placement-coordinator",
      role: "Placement Coordinator",
      organization: "Training & Placement (T&P) Cell, NIT Raipur",
      tag: "LEADERSHIP",
      highlights: [
        "Coordinated on-campus placement drives for the MCA batch.",
        "Managed test and interview logistics end to end.",
        "Assisted visiting recruiters throughout campus hiring processes.",
      ],
    },
    {
      id: "sports",
      role: "Athletics & Sports",
      organization: "Volleyball & Badminton",
      tag: "EXTRACURRICULAR",
      highlights: [
        "Competed in district-level volleyball.",
        "Active weekend badminton player.",
      ],
    },
  ] satisfies LeadershipEntry[],
} as const;
