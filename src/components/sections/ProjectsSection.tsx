import { lazy, Suspense } from "react";
import { ExternalLink, Github } from "lucide-react";
import { projects } from "../../data/projects";
import { projectsSequence } from "../../sequences/projects";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

const PipelineDiagram = lazy(() =>
  import("../diagrams/PipelineDiagram").then((m) => ({ default: m.PipelineDiagram }))
);

export function ProjectsSection() {
  const { ref, isInView } = useSectionObserver(projectsSequence, 0.12);

  return (
    <section
      ref={ref}
      id="projects"
      aria-labelledby="projects-heading"
      className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div id="projects-heading">
        <SectionHeader
          index="04"
          label="Projects"
          title="Featured Engineering Systems"
          agent="backend"
          description="Two full-stack AI and routing systems built end to end. Interact with each pipeline diagram to inspect how data flows through the architecture."
        />
      </div>

      <div className="space-y-12">
        {projects.map((project) => (
          <article
            key={project.id}
            id={`project-${project.id}`}
            className="border border-white/12 bg-[#0e0e12] p-5 sm:p-7 md:p-8"
          >
            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className="font-mono text-xs font-medium"
                    style={{ color: project.accent }}
                  >
                    {project.index}
                  </span>
                  <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {project.title}
                  </h3>
                  {project.status ? (
                    <span className="border border-[#f97316]/40 bg-[#f97316]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#fdba74]">
                      {project.status}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300">
                  {project.tagline}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={project.repoLabel}
                    className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-white/35 hover:bg-white/[0.08]"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                ) : null}
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${project.title} live demo`}
                    className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-white/35 hover:bg-white/[0.08]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Live demo</span>
                  </a>
                ) : null}
              </div>
            </div>

            {/* Stack chips */}
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${project.title} technology stack`}>
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="border border-white/10 bg-[#14141a] px-2.5 py-0.5 font-mono text-[11px] text-zinc-300"
                >
                  {tech}
                </li>
              ))}
            </ul>

            {/* Technical highlights */}
            <ul className="mt-5 space-y-2 text-sm leading-relaxed text-zinc-300">
              {project.highlights.map((item, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0"
                    style={{ backgroundColor: project.accent }}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Interactive SVG Pipeline Diagram */}
            <div className="mt-6">
              <Suspense
                fallback={
                  <div className="h-36 border border-white/10 bg-[#0d0d11] p-4 font-mono text-xs text-zinc-500">
                    Loading pipeline diagram...
                  </div>
                }
              >
                <PipelineDiagram
                  id={`pipeline-${project.id}`}
                  nodes={project.pipeline}
                  accent={project.accent}
                  isInView={isInView}
                  showRouteGraph={project.id === "routewise"}
                />
              </Suspense>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
