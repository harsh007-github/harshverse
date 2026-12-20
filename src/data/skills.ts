export interface SkillCategory {
  id: string;
  label: string;
  shortLabel: string;
  accent: string;
  items: string[];
  related: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: "languages",
    label: "Languages",
    shortLabel: "LANG",
    accent: "#3b82f6",
    items: ["C++", "C", "Java", "Python", "JavaScript", "SQL", "Bash"],
    related: ["ai", "frameworks", "core"],
  },
  {
    id: "ai",
    label: "AI & Retrieval",
    shortLabel: "AI / RAG",
    accent: "#8b5cf6",
    items: [
      "RAG Pipelines",
      "LangChain (LCEL)",
      "LangGraph",
      "Gemini API",
      "Hugging Face",
      "BGE Embeddings",
      "FAISS",
    ],
    related: ["languages", "frameworks", "databases"],
  },
  {
    id: "frameworks",
    label: "Frameworks & Web",
    shortLabel: "WEB / API",
    accent: "#06b6d4",
    items: ["FastAPI", "React", "Streamlit", "REST APIs"],
    related: ["ai", "databases", "tools"],
  },
  {
    id: "databases",
    label: "Databases",
    shortLabel: "DATA",
    accent: "#22c55e",
    items: ["PostgreSQL", "MySQL", "SQLite", "MongoDB", "Redis"],
    related: ["frameworks", "ai", "core"],
  },
  {
    id: "tools",
    label: "Developer Tools",
    shortLabel: "TOOLS",
    accent: "#f97316",
    items: [
      "Git",
      "GitHub",
      "Docker",
      "Linux/CLI",
      "Postman",
      "Swagger",
      "VS Code",
      "Claude Code",
      "Antigravity",
      "OpenCode",
    ],
    related: ["frameworks", "languages"],
  },
  {
    id: "core",
    label: "Core CS",
    shortLabel: "CS CORE",
    accent: "#60a5fa",
    items: [
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "DBMS",
      "Operating Systems",
      "Computer Networks",
    ],
    related: ["languages", "databases"],
  },
];

export const skillConnections: Array<[string, string]> = [
  ["languages", "ai"],
  ["languages", "core"],
  ["languages", "frameworks"],
  ["ai", "frameworks"],
  ["ai", "databases"],
  ["frameworks", "databases"],
  ["frameworks", "tools"],
  ["databases", "core"],
];
