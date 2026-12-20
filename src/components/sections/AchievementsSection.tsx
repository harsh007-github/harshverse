import { ArrowUpRight } from "lucide-react";
import { achievements, type AchievementItem } from "../../data/achievements";
import { achievementsSequence } from "../../sequences/achievements";
import { useBuildTarget } from "../../hooks/useBuildTarget";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function AchievementCard({
  item,
  cardProgress,
  stampable,
}: {
  item: AchievementItem;
  cardProgress: number;
  stampable: boolean;
}) {
  const itemTarget = useBuildTarget<HTMLDivElement>(`ach-${item.id}`);
  const eased = easeOutCubic(cardProgress);
  const displayValue = Math.round(item.primaryValue * eased);

  const isSelectActive =
    itemTarget.isActive && itemTarget.snapshot.action === "select";

  const markerPercent = item.scale
    ? Math.max(
        4,
        Math.min(
          96,
          ((item.scale.value - item.scale.min) / (item.scale.max - item.scale.min)) *
            100
        )
      )
    : 0;

  return (
    <div
      ref={itemTarget.ref}
      id={`ach-${item.id}`}
      data-build-kind="custom"
      data-build-stamp={stampable ? "true" : undefined}
      className="flex flex-col justify-between border border-white/10 bg-[#0e0e12] p-5 transition-[border-color,box-shadow,opacity,transform] duration-250 hover:border-white/25"
      style={{
        opacity: 0.12 + cardProgress * 0.88,
        transform: `translateY(${((1 - cardProgress) * 8).toFixed(1)}px)`,
        borderColor: isSelectActive ? "#06b6d4" : undefined,
        boxShadow: isSelectActive ? "0 0 0 1px rgba(6, 182, 212, 0.35)" : undefined,
      }}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-zinc-100">{item.platform}</span>
          <span
            className="border px-2 py-0.5 font-mono text-[10px] tracking-wider"
            style={{
              borderColor: `${item.accent}55`,
              backgroundColor: `${item.accent}14`,
              color: item.accent,
            }}
          >
            {item.badge}
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {item.id === "nimcet" ? "AIR " : ""}
            {displayValue}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            {item.primaryLabel}
          </span>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.secondary}</p>

        {/* Honest rating scale animated directly from FRONTEND's reveal progress */}
        {item.scale ? (
          <div className="mt-4">
            <div className="mb-1 flex justify-between font-mono text-[9px] text-zinc-500">
              <span>{item.scale.min}</span>
              <span>{item.scale.label}</span>
              <span>{item.scale.max}</span>
            </div>
            <div className="relative h-1.5 w-full bg-white/[0.08]">
              <div
                className="h-full"
                style={{
                  width: `${(markerPercent * eased).toFixed(1)}%`,
                  backgroundColor: item.accent,
                }}
              />
            </div>
          </div>
        ) : null}

        {/* Percentile bar animated directly from FRONTEND's reveal progress */}
        {item.percentileBar ? (
          <div className="mt-3">
            <div className="mb-1 flex justify-between font-mono text-[9px] text-zinc-500">
              <span>{item.percentileBar.label}</span>
              <span style={{ color: item.accent }}>
                {item.percentileBar.topPercent}%
              </span>
            </div>
            <div className="h-1 w-full bg-white/[0.08]">
              <div
                className="h-full"
                style={{
                  width: `${((100 - item.percentileBar.topPercent) * eased).toFixed(1)}%`,
                  backgroundColor: `${item.accent}88`,
                }}
              />
            </div>
          </div>
        ) : null}
      </div>

      {item.href ? (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex w-fit items-center gap-1 font-mono text-xs text-zinc-300 transition-colors hover:text-white"
        >
          <span>View {item.platform} profile</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

export function AchievementsSection() {
  const { ref } = useSectionObserver(achievementsSequence, 0.2);
  const gridTarget = useBuildTarget<HTMLDivElement>("achievements-grid");
  const overall = gridTarget.isBuilt ? 1 : gridTarget.progress;

  return (
    <section
      ref={ref}
      id="achievements"
      aria-labelledby="achievements-heading"
      className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div id="achievements-heading">
        <SectionHeader
          index="05"
          label="Competitive Programming & Achievements"
          title="Ratings & Ranks"
          agent="reviewer"
        />
      </div>

      <div
        ref={gridTarget.ref}
        id="achievements-grid"
        data-build-kind="custom"
        className="grid gap-4 sm:grid-cols-2"
      >
        {achievements.map((item, idx) => {
          const cardProgress = gridTarget.isBuilt
            ? 1
            : clamp01((overall - idx * 0.14) / 0.58);

          return (
            <AchievementCard
              key={item.id}
              item={item}
              cardProgress={cardProgress}
              stampable={item.id === "nimcet"}
            />
          );
        })}
      </div>
    </section>
  );
}