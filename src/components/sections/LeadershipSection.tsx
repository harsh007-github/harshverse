import { profile } from "../../data/profile";
import { leadershipSequence } from "../../sequences/leadership";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

export function LeadershipSection() {
  const { ref } = useSectionObserver(leadershipSequence, 0.25);

  return (
    <section
      ref={ref}
      id="leadership"
      aria-labelledby="leadership-heading"
      className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div id="leadership-heading">
        <SectionHeader
          index="06"
          label="Leadership & Extracurricular"
          title="Beyond the Codebase"
          agent="researcher"
        />
      </div>

      <div id="leadership-board" className="grid gap-4 md:grid-cols-2">
        {profile.leadership.map((entry) => (
          <article
            key={entry.id}
            id={`lead-${entry.id}`}
            className="border border-white/10 bg-[#0e0e12] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] tracking-wider text-zinc-300">
                {entry.tag}
              </span>
            </div>
            <h3 className="mt-3 text-lg font-semibold text-zinc-100">
              {entry.role}
            </h3>
            <p className="mt-0.5 font-mono text-xs text-[#06b6d4]">
              {entry.organization}
            </p>
            <ul className="mt-4 space-y-2 text-sm text-zinc-300">
              {entry.highlights.map((h, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 bg-zinc-500" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
