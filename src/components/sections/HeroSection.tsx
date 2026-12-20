import { ArrowDown, Code2, Github, Linkedin, MapPin, RotateCcw } from "lucide-react";
import { links } from "../../data/links";
import { profile } from "../../data/profile";
import { heroSequence } from "../../sequences/hero";
import { useBuildTarget } from "../../hooks/useBuildTarget";
import { useSectionObserver } from "../../hooks/useSectionObserver";

interface HeroSectionProps {
  onReplay: () => void;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function HeroSection({ onReplay }: HeroSectionProps) {
  const { ref } = useSectionObserver(heroSequence, 0.25);

  const frameTarget = useBuildTarget<HTMLDivElement>("hero-frame");
  const badgeTarget = useBuildTarget<HTMLDivElement>("hero-badge");
  const nameTarget = useBuildTarget<HTMLHeadingElement>("hero-name");
  const taglineTarget = useBuildTarget<HTMLDivElement>("hero-tagline");
  const actionsTarget = useBuildTarget<HTMLDivElement>("hero-actions");

  const frameProgress = frameTarget.isBuilt ? 1 : frameTarget.progress;
  const tickVisible = (threshold: number) =>
    frameTarget.isBuilt || frameProgress >= threshold;

  const visibleNameChars = nameTarget.isBuilt
    ? profile.name.length
    : Math.round(profile.name.length * nameTarget.progress);
  const visibleName = profile.name.slice(0, visibleNameChars);
  const showNameCaret =
    nameTarget.isActive &&
    !nameTarget.isBuilt &&
    nameTarget.snapshot.action === "type";

  const taglineProgress = taglineTarget.isBuilt ? 1 : taglineTarget.progress;
  const titleSweep = taglineTarget.isBuilt ? 1 : clamp01(taglineProgress * 2.2);
  const quoteVisible = taglineTarget.isBuilt || taglineProgress >= 0.28;
  const introVisible = taglineTarget.isBuilt || taglineProgress >= 0.56;
  const locationVisible = taglineTarget.isBuilt || taglineProgress >= 0.04;

  const actionVisible = (stepIndex: number) =>
    actionsTarget.isBuilt || actionsTarget.subStep >= stepIndex;

  return (
    <section
      ref={ref}
      id="hero"
      aria-label="Introduction"
      className="relative flex min-h-[92vh] items-center justify-center px-4 pt-24 pb-16 sm:px-6 lg:px-8"
    >
      <div
        ref={frameTarget.ref}
        id="hero-frame"
        data-build-kind="frame"
        className="relative mx-auto w-full max-w-5xl border border-white/[0.08] bg-[#0c0c10]/70 p-6 sm:p-10 md:p-14 backdrop-blur-[2px]"
      >
        {/* Corner CAD ticks snap in clockwise as ARCHITECT traces the frame */}
        <span
          aria-hidden="true"
          className="absolute -top-px -left-px h-3 w-3 border-t border-l border-[#3b82f6] transition-opacity duration-200"
          style={{ opacity: tickVisible(0.02) ? 1 : 0 }}
        />
        <span
          aria-hidden="true"
          className="absolute -top-px -right-px h-3 w-3 border-t border-r border-[#8b5cf6] transition-opacity duration-200"
          style={{ opacity: tickVisible(0.25) ? 1 : 0 }}
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-[#f97316] transition-opacity duration-200"
          style={{ opacity: tickVisible(0.5) ? 1 : 0 }}
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-px -left-px h-3 w-3 border-b border-l border-[#22c55e] transition-opacity duration-200"
          style={{ opacity: tickVisible(0.75) ? 1 : 0 }}
        />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div
            ref={badgeTarget.ref}
            id="hero-badge"
            data-build-stamp="true"
            className="inline-flex items-center gap-2 border border-white/10 bg-[#111115] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" aria-hidden="true" />
            <span>workspace: harsh-khandelwal</span>
          </div>

          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-400 transition-colors hover:border-white/25 hover:text-zinc-100"
            aria-label="Replay hero agent build animation"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>

        <div>
          <p
            className="mb-3 flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-opacity duration-300"
            style={{ opacity: locationVisible ? 1 : 0.08 }}
          >
            <MapPin className="h-3.5 w-3.5 text-[#06b6d4]" aria-hidden="true" />
            <span>{profile.location}</span>
          </p>

          <h1
            ref={nameTarget.ref}
            id="hero-name"
            data-build-kind="custom"
            aria-label={profile.name}
            className="text-4xl font-semibold tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[4.75rem] lg:leading-[1.05]"
          >
            <span className="relative block">
              <span className="invisible" aria-hidden="true">
                {profile.name}
              </span>
              <span className="absolute inset-0" aria-hidden="true">
                {visibleName}
                {showNameCaret ? <span className="build-caret" /> : null}
              </span>
            </span>
          </h1>

          <div
            ref={taglineTarget.ref}
            id="hero-tagline"
            data-build-kind="custom"
            className="mt-5 space-y-3"
          >
            <p className="font-mono text-xs tracking-wide text-[#06b6d4] sm:text-sm">
              <span
                data-build-kind="highlight"
                className="inline px-1 -mx-1 transition-colors duration-300"
                style={{
                  backgroundImage: taglineTarget.isActive
                    ? "linear-gradient(to right, rgba(6, 182, 212, 0.22), rgba(6, 182, 212, 0.22))"
                    : "none",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "left center",
                  backgroundSize: `${(titleSweep * 100).toFixed(1)}% 100%`,
                  opacity: taglineTarget.isBuilt || taglineProgress > 0.02 ? 1 : 0.12,
                }}
              >
                {profile.titleLine}
              </span>
            </p>
            <p
              className="max-w-2xl text-lg font-medium leading-snug text-zinc-200 sm:text-xl transition-[opacity,transform] duration-300"
              style={{
                opacity: quoteVisible ? 1 : 0.08,
                transform: quoteVisible ? "translateY(0)" : "translateY(6px)",
              }}
            >
              &ldquo;{profile.tagline}&rdquo;
            </p>
            <p
              className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base transition-[opacity,transform] duration-300"
              style={{
                opacity: introVisible ? 1 : 0.08,
                transform: introVisible ? "translateY(0)" : "translateY(6px)",
              }}
            >
              {profile.heroIntro}
            </p>
          </div>
        </div>

        <div
          ref={actionsTarget.ref}
          id="hero-actions"
          data-build-kind="custom"
          className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 border border-[#3b82f6] bg-[#3b82f6]/15 px-5 py-2.5 text-sm font-medium text-white transition-[opacity,transform,background-color] duration-250 hover:bg-[#3b82f6]/25"
              style={{
                opacity: actionVisible(1) ? 1 : 0.08,
                transform: actionVisible(1) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <span>View Projects</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-[opacity,transform,border-color,color] duration-250 hover:border-white/30 hover:text-white"
              style={{
                opacity: actionVisible(2) ? 1 : 0.08,
                transform: actionVisible(2) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <span>Contact Me</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-10 w-10 items-center justify-center border border-white/12 bg-white/[0.02] text-zinc-300 transition-[opacity,transform,border-color,color] duration-250 hover:border-white/30 hover:text-white"
              style={{
                opacity: actionVisible(3) ? 1 : 0.08,
                transform: actionVisible(3) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-10 w-10 items-center justify-center border border-white/12 bg-white/[0.02] text-zinc-300 transition-[opacity,transform,border-color,color] duration-250 hover:border-white/30 hover:text-white"
              style={{
                opacity: actionVisible(4) ? 1 : 0.08,
                transform: actionVisible(4) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={links.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LeetCode profile"
              className="inline-flex h-10 w-10 items-center justify-center border border-white/12 bg-white/[0.02] text-zinc-300 transition-[opacity,transform,border-color,color] duration-250 hover:border-white/30 hover:text-white"
              style={{
                opacity: actionVisible(5) ? 1 : 0.08,
                transform: actionVisible(5) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}