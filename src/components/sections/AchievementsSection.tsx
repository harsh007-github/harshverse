import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { achievements } from "../../data/achievements";
import { achievementsSequence } from "../../sequences/achievements";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { useAgent } from "../../agents/AgentContext";
import { SectionHeader } from "../ui/SectionHeader";

function AnimatedCounter({
  target,
  active,
  reducedMotion,
}: {
  target: number;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [value, setValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion || !active) {
      if (reducedMotion) setValue(target);
      return;
    }

    const duration = 900;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, reducedMotion, target]);

  return <>{value}</>;
}

export function AchievementsSection() {
  const { ref, hasEntered } = useSectionObserver(achievementsSequence, 0.2);
  const { prefersReducedMotion } = useAgent();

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

      <div id="achievements-grid" className="grid gap-4 sm:grid-cols-2">
        {achievements.map((item) => {
          const markerPercent = item.scale
            ? Math.max(
                4,
                Math.min(
                  96,
                  ((item.scale.value - item.scale.min) /
                    (item.scale.max - item.scale.min)) *
                    100
                )
              )
            : 0;

          return (
            <div
              key={item.id}
              id={`ach-${item.id}`}
              className="flex flex-col justify-between border border-white/10 bg-[#0e0e12] p-5 transition-colors hover:border-white/25"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-100">
                    {item.platform}
                  </span>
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
                    <AnimatedCounter
                      target={item.primaryValue}
                      active={hasEntered}
                      reducedMotion={prefersReducedMotion}
                    />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    {item.primaryLabel}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {item.secondary}
                </p>

                {/* Static honest rating scale */}
                {item.scale ? (
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between font-mono text-[9px] text-zinc-500">
                      <span>{item.scale.min}</span>
                      <span>{item.scale.label}</span>
                      <span>{item.scale.max}</span>
                    </div>
                    <div className="relative h-1.5 w-full bg-white/[0.08]">
                      <div
                        className="h-full transition-all duration-700"
                        style={{
                          width: `${hasEntered ? markerPercent : 0}%`,
                          backgroundColor: item.accent,
                        }}
                      />
                    </div>
                  </div>
                ) : null}

                {/* Static percentile bar for LeetCode */}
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
                          width: `${100 - item.percentileBar.topPercent}%`,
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
        })}
      </div>
    </section>
  );
}
