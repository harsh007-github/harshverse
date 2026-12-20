import { profile, type LeadershipEntry } from "../../data/profile";
import { leadershipSequence } from "../../sequences/leadership";
import { useBuildTarget } from "../../hooks/useBuildTarget";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

function LeadershipCard({
  entry,
  stampable,
}: {
  entry: LeadershipEntry;
  stampable: boolean;
}) {
  const target = useBuildTarget<HTMLElement>(`lead-${entry.id}`);
  const cardVisible = target.isBuilt || target.isActive;

  return (
    <article
      ref={target.ref}
      id={`lead-${entry.id}`}
      data-build-kind="custom"
      data-build-stamp={stampable ? "true" : undefined}
      className="border border-white/10 bg-[#0e0e12] p-5 sm:p-6 transition-[opacity,transform,border-color] duration-300"
      style={{
        opacity: cardVisible ? 1 : 0.12,
        transform: cardVisible ? "translateY(0)" : "translateY(8px)",
        borderColor:
          target.isActive && !target.isBuilt
            ? "rgba(6, 182, 212, 0.5)"
            : undefined,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] tracking-wider text-zinc-300">
          {entry.tag}
        </span>
      </div>
      <h3 className="mt-3 text-lg font-semibold text-zinc-100">{entry.role}</h3>
      <p className="mt-0.5 font-mono text-xs text-[#06b6d4]">{entry.organization}</p>
      <ul className="mt-4 space-y-2 text-sm text-zinc-300">
        {entry.highlights.map((h, i) => {
          const itemVisible = target.isBuilt || target.subStep >= i + 1;
          return (
            <li
              key={i}
              className="flex gap-2.5 transition-[opacity,transform] duration-250"
              style={{
                opacity: itemVisible ? 1 : 0.1,
                transform: itemVisible ? "translateX(0)" : "translateX(-6px)",
              }}
            >
              <span
                className="mt-2 h-1 w-1 shrink-0 transition-colors duration-200"
                style={{
                  backgroundColor: itemVisible ? "#06b6d4" : "#71717a",
                }}
                aria-hidden="true"
              />
              <span>{h}</span>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export function LeadershipSection() {
  const { ref } = useSectionObserver(leadershipSequence, 0.25);
  const frameTarget = useBuildTarget<HTMLDivElement>("leadership-frame");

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

      <div
        ref={frameTarget.ref}
        id="leadership-frame"
        data-build-kind="frame"
        className="border border-white/[0.06] bg-[#0b0b0f]/40 p-3 sm:p-4"
      >
        <div id="leadership-board" className="grid gap-4 md:grid-cols-2">
          {profile.leadership.map((entry) => (
            <LeadershipCard
              key={entry.id}
              entry={entry}
              stampable={entry.id === "placement-coordinator"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}