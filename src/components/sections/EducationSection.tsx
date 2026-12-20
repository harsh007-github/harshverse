import { GraduationCap, MapPin } from "lucide-react";
import { profile } from "../../data/profile";
import { educationSequence } from "../../sequences/education";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

export function EducationSection() {
  const { ref, hasEntered } = useSectionObserver(educationSequence, 0.25);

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

      <div id="education-timeline" className="relative pl-8 sm:pl-10">
        {/* Progressive vertical SVG stroke line */}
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
            strokeDasharray="200"
            strokeDashoffset={hasEntered ? "0" : "200"}
            className="transition-[stroke-dashoffset] duration-1000 ease-out"
          />
        </svg>

        <ol className="space-y-6">
          {profile.education.map((edu) => (
            <li
              key={edu.id}
              id={`edu-${edu.id}`}
              className="relative border border-white/10 bg-[#0e0e12] p-5 sm:p-6 transition-colors hover:border-white/20"
            >
              {/* Timeline node */}
              <span
                aria-hidden="true"
                className="absolute -left-[27px] top-7 h-3 w-3 border border-[#3b82f6] bg-[#0a0a0c] sm:-left-[33px]"
              />

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[#3b82f6]">
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{edu.period}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-semibold text-zinc-100 sm:text-xl">
                    {edu.institution}
                  </h3>
                  <p className="mt-0.5 text-sm text-zinc-300">{edu.degree}</p>
                </div>

                <div className="border border-white/12 bg-[#14141a] px-3 py-1.5 text-right font-mono">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                    {edu.scoreLabel}
                  </div>
                  <div className="text-base font-semibold text-white">
                    {edu.scoreValue}
                  </div>
                </div>
              </div>

              <p className="mt-3 flex items-center gap-1.5 font-mono text-xs text-zinc-500">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                <span>{edu.location}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
