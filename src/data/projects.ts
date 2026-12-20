import { links } from "./links";

export interface PipelineNode {
  id: string;
  label: string;
  shortLabel: string;
  detail: string;
  tech?: string;
}

export interface ProjectData {
  id: string;
  index: string;
  title: string;
  tagline: string;
  status?: string;
  repoUrl: string;
  repoLabel: string;
  liveUrl: string;
  stack: string[];
  highlights: string[];
  pipeline: PipelineNode[];
  accent: string;
  layout: "left" | "right";
}

export const projects: ProjectData[] = [
  {
    id: "vidquery-rag",
    index: "01",
    title: "VidQuery-RAG",
    tagline:
      "Full-stack, multi-video YouTube research platform with timestamp-exact hybrid retrieval and citation-validated answers.",
    repoUrl: links.vidqueryRepo,
    repoLabel: "View VidQuery-RAG source on GitHub",
    liveUrl: links.vidqueryLive,
    stack: ["Python", "FastAPI", "React", "SQLite", "FAISS", "LangGraph", "Gemini"],
    highlights: [
      "Full-stack, multi-video YouTube research platform with asynchronous background ingestion and transcript caching.",
      "Preserves exact source timestamps through segment-aware chunking, avoiding character-position estimation.",
      "Configurable hybrid retrieval: BGE-small dense embeddings (FAISS), BM25 sparse search, Reciprocal Rank Fusion (RRF), video-level filtering, and lazy-loaded cross-encoder reranking.",
      "6-node stateful LangGraph workflow: query classification, conditional retrieval retries, Gemini-powered grounded generation, strict citation validation.",
      "React split-screen workspace and a reproducible evaluation suite.",
    ],
    pipeline: [
      {
        id: "youtube",
        label: "YouTube Videos",
        shortLabel: "01",
        detail:
          "Multi-video URL ingestion queued through asynchronous background workers.",
        tech: "FastAPI + Async",
      },
      {
        id: "transcript",
        label: "Transcript Processing",
        shortLabel: "02",
        detail:
          "Extracts raw captions and caches transcripts locally in SQLite to avoid redundant fetches.",
        tech: "SQLite Cache",
      },
      {
        id: "chunking",
        label: "Chunking",
        shortLabel: "03",
        detail:
          "Segment-aware chunking preserves exact source timestamps without character-position estimation.",
        tech: "Timestamp-Exact",
      },
      {
        id: "retrieval",
        label: "Hybrid Retrieval",
        shortLabel: "04",
        detail:
          "BGE-small dense embeddings (FAISS) + BM25 sparse search fused via Reciprocal Rank Fusion (RRF) with video-level filtering.",
        tech: "FAISS + BM25 + RRF",
      },
      {
        id: "reranking",
        label: "Reranking",
        shortLabel: "05",
        detail:
          "Lazy-loaded cross-encoder reranking scores candidate chunks for higher precision.",
        tech: "Cross-Encoder",
      },
      {
        id: "answers",
        label: "Grounded Answers",
        shortLabel: "06",
        detail:
          "6-node stateful LangGraph workflow with query classification, conditional retries, Gemini generation, and strict citation validation.",
        tech: "LangGraph + Gemini",
      },
    ],
    accent: "#22c55e",
    layout: "left",
  },
  {
    id: "routewise",
    index: "02",
    title: "RouteWise",
    tagline:
      "AI-powered multimodal travel planner discovering and ranking direct and connecting train and flight journeys.",
    status: "In development",
    repoUrl: links.routewiseRepo,
    repoLabel: "View RouteWise source on GitHub",
    liveUrl: links.routewiseLive,
    stack: ["Python", "FastAPI", "React", "MongoDB", "Gemini", "RailRadar", "SerpAPI"],
    highlights: [
      "Building an AI-powered multimodal travel planner integrating train and flight APIs to discover and compare direct and connecting journeys.",
      "Engineering a time-aware, graph-based routing engine with transfer validation and multi-criteria ranking by cost, duration, and transfer preferences.",
      "Integrating Gemini API for natural-language travel queries and context-grounded itinerary explanations.",
      "Developing a React interface for route visualization and comparison.",
    ],
    pipeline: [
      {
        id: "query",
        label: "User Query",
        shortLabel: "01",
        detail:
          "Natural-language travel request specifying origin, destination, and preferences.",
        tech: "React Input",
      },
      {
        id: "interpretation",
        label: "AI Interpretation",
        shortLabel: "02",
        detail:
          "Gemini API parses natural-language intent into structured routing constraints.",
        tech: "Gemini API",
      },
      {
        id: "discovery",
        label: "Route Discovery",
        shortLabel: "03",
        detail:
          "Queries train and flight APIs (RailRadar, SerpAPI) for direct and connecting legs.",
        tech: "RailRadar + SerpAPI",
      },
      {
        id: "routing",
        label: "Graph-Based Routing",
        shortLabel: "04",
        detail:
          "Time-aware graph engine constructs valid journeys with transfer validation.",
        tech: "Graph Engine",
      },
      {
        id: "ranking",
        label: "Ranking",
        shortLabel: "05",
        detail:
          "Multi-criteria scoring across cost, duration, and transfer preferences.",
        tech: "Multi-Criteria",
      },
      {
        id: "itinerary",
        label: "Itinerary",
        shortLabel: "06",
        detail:
          "Context-grounded itinerary explanations rendered for side-by-side comparison.",
        tech: "Gemini + React",
      },
    ],
    accent: "#3b82f6",
    layout: "right",
  },
];
