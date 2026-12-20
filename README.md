# Harsh Khandelwal — Interactive Developer Portfolio

An interactive developer portfolio built around a collaborative **AI-agent workspace** concept. Five specialized coding agents (`ARCHITECT`, `FRONTEND`, `BACKEND`, `RESEARCHER`, `REVIEWER`) with custom SVG cursors construct each section on the canvas as you scroll.

## Tech Stack

- **Framework:** React 19 + Vite 6 + TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + CSS design tokens
- **Motion:** Framer Motion + GSAP (installed for future scroll-linked extensions) + custom rAF `AgentController`
- **Icons:** `lucide-react`
- **Fonts:** Self-hosted `Inter` and `JetBrains Mono` via `@fontsource` (zero external CDN requests)

## Project Structure

```text
src/
  agents/       # AgentController, AgentContext, CursorLayer, agents.config, types
  sequences/    # Declarative per-section choreography (hero.ts .. contact.ts)
  components/
    diagrams/   # Interactive SVG PipelineDiagram (lazy-loaded)
    log/        # Collapsible real-time AgentActivityLog
    nav/        # FloatingNav pill + lazy-loaded Ctrl/Cmd+K CommandPalette
    sections/   # Hero, About, Education, Skills, Projects, Achievements, Leadership, Contact
    ui/         # Shared SectionHeader
  data/         # Single source of truth for all content and links
  hooks/        # IntersectionObserver hook for section activation
  styles/       # Design tokens, grid/noise backgrounds, keyframe animations
```

## How the Agent Animation System Works

- **`src/agents/AgentController.ts`** manages all 5 agents using a single `requestAnimationFrame` loop that updates cursor positions via `transform: translate3d(...)` directly on DOM refs (avoiding React re-renders per frame). The loop automatically pauses when agents are idle or the browser tab is hidden.
- **Declarative sequences** live in `src/sequences/` and are built from typed steps: `move`, `draw`, `type`, `select`, `reveal`, `review`, `wait`, and `parallel`.
- **Adding a new section sequence:**
  1. Create `src/sequences/mySection.ts` exporting a `SectionSequence`.
  2. Call `useSectionObserver(mySectionSequence)` in your section component.
- **Accessibility & fallbacks:**
  - Respects `prefers-reduced-motion: reduce` by skipping cursor choreography and rendering content immediately.
  - On mobile/touch devices (`<768px` or `pointer: coarse`), multi-cursor travel is disabled while keeping the layout and content fully usable.

## Editing Content

All copy, skills, projects, achievements, and external URLs live in `src/data/`:

- **`src/data/links.ts`** — single source for email, GitHub, LinkedIn, LeetCode, project repository URLs, and optional live-demo URLs (`vidqueryLive`, `routewiseLive`). GitHub and Live Demo buttons render only when their URL is non-empty.
- **`src/data/profile.ts`** — name, tagline, about README lines, education, and leadership entries.
- **`src/data/skills.ts`** — 6 skill categories and their related connections.
- **`src/data/projects.ts`** — VidQuery-RAG and RouteWise details and pipeline nodes.
- **`src/data/achievements.ts`** — competitive programming ratings and NIMCET 2025 rank.

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```
