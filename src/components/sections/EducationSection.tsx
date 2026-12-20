import { GraduationCap, MapPin } from "lucide-react";
import { profile, type EducationEntry } from "../../data/profile";
import { educationSequence } from "../../sequences/education";
import { useBuildTarget } from "../../hooks/useBuildTarget";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

function EducationItem({
  edu,
  nodeVisible,
  stampable,
}: {
  edu: EducationEntry;
  nodeVisible: boolean;
  stampable: boolean;
}) {
  const target = useBuildTarget<HTMLLIElement>(`edu-${edu.id}`);
  const progress = target.isBuilt ? 1 : target.progress;
  const visibleChars = target.isBuilt
    ? edu.institution.length
    : Math.round(edu.institution.length * progress);
  const visibleTitle = edu.institution.slice(0, visibleChars);
  const showCaret =
    target.isActive && !target.isBuilt && target.snapshot.action === "type";

  return (
    <li
      ref={target.ref}
      id={`edu-${edu.id}`}
      data-build-kind="custom"
      data-build-stamp={stampable ? "true" : undefined}
      className="relative border border-white/10 bg-[#0e0e12] p-5 sm:p-6 transition-[border-color,opacity,transform] duration-300 hover:border-white/20"
      style={{
        opacity: target.isBuilt || target.isActive ? 1 : 0.25,
        transform: target.isBuilt || target.isActive ? "translateY(0)" : "translateY(6px)",
        borderColor: target.isActive && !target.isBuilt ? "rgba(139, 92, 246, 0.55)" : undefined,
      }}
    >
      {/* Timeline node lights up when ARCHITECT's stroke passes it */}
      <span
        aria-hidden="true"
        className="absolute -left-[27px] top-7 h-3 w-3 border bg-[#0a0a0c] transition-colors duration-200 sm:-left-[33px]"
        style={{
          borderColor: nodeVisible ? "#3b82f6" : "rgba(255,255,255,0.16)",
          backgroundColor: nodeVisible ? "rgba(59, 130, 246, 0.25)" : "#0a0a0c",
        }}
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 font-mono text-xs text-[#3b82f6]">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{edu.period}</span>
          </div>
          <h3
            aria-label={edu.institution}
            className="mt-1.5 text-lg font-semibold text-zinc-100 sm:text-xl"
          >
            <span className="relative block">
              <span className="invisible" aria-hidden="true">
                {edu.institution}
              </span>
              <span className="absolute inset-0" aria-hidden="true">
                {visibleTitle}
                {showCaret ? <span className="build-caret" /> : null}
              </span>
            </span>
          </h3>
          <p
            className="mt-0.5 text-sm text-zinc-300 transition-opacity duration-300"
            style={{ opacity: target.isBuilt || progress >= 0.45 ? 1 : 0.15 }}
          >
            {edu.degree}
          </p>
        </div>

        <div
          className="border border-white/12 bg-[#14141a] px-3 py-1.5 text-right font-mono transition-opacity duration-300"
          style={{ opacity: target.isBuilt || progress >= 0.72 ? 1 : 0.15 }}
        >
          <div className="text-[10px] uppercase tracking-wider text-zinc-500">
            {edu.scoreLabel}
          </div>
          <div className="text-base font-semibold text-white">{edu.scoreValue}</div>
        </div>
      </div>

      <p
        className="mt-3 flex items-center gap-1.5 font-mono text-xs text-zinc-500 transition-opacity duration-300"
        style={{ opacity: target.isBuilt || progress >= 0.75 ? 1 : 0.15 }}
      >
        <MapPin className="h-3 w-3" aria-hidden="true" />
        <span>{edu.location}</span>
      </p>
    </li>
  );
}

export function EducationSection() {
  const { ref } = useSectionObserver(educationSequence, 0.25);
  const timelineTarget = useBuildTarget<HTMLDivElement>("education-timeline");
  const strokeProgress = timelineTarget.isBuilt ? 1 : timelineTarget.progress;

  return (
    <section
      ref={ref}
      id="education"
      aria-labelledby="education-heading"
      className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div id="education-heading">
        <SectionHeader
          index="02"
          label="Education"
          title="Academic Foundation"
          agent="architect"
        />
      </div>

      <div
        ref={timelineTarget.ref}
        id="education-timeline"
        data-build-kind="stroke"
        className="relative pl-8 sm:pl-10"
      >
        {/* Vertical SVG stroke synced frame-by-frame to ARCHITECT's draw progress */}
        <svg
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-2.5 w-2 sm:left-3"
          preserveAspectRatio="none"
          viewBox="0 0 8 200"
        >
          <line
            x1="4"
            y1="0"
            x2="4"
            y2="200"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.5"
          />
          <line
            x1="4"
            y1="0"
            x2="4"
            y2="200"
            stroke="#3b82f6"
            strokeWidth="1.5"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - strokeProgress}
          />
        </svg>

        <ol className="space-y-6">
          {profile.education.map((edu, idx) => (
            <EducationItem
              key={edu.id}
              edu={edu}
              nodeVisible={timelineTarget.isBuilt || strokeProgress >= (idx === 0 ? 0.16 : 0.6)}
              stampable={edu.id === "nit-raipur"}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}