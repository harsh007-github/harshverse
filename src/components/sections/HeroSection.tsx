import { useEffect } from "react";
import { ArrowDown, Code2, Github, Linkedin, MapPin, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { links } from "../../data/links";
import { profile } from "../../data/profile";
import { useAgent } from "../../agents/AgentContext";
import { heroSequence } from "../../sequences/hero";
import { useSectionObserver } from "../../hooks/useSectionObserver";

interface HeroSectionProps {
  onReplay: () => void;
}

export function HeroSection({ onReplay }: HeroSectionProps) {
  const { ref } = useSectionObserver(heroSequence, 0.25);
  const { prefersReducedMotion } = useAgent();

  useEffect(() => {
    // Trigger initial hero sequence on mount
  }, []);

  return (
    <section
      ref={ref}
      id="hero"
      aria-label="Introduction"
      className="relative flex min-h-[92vh] items-center justify-center px-4 pt-24 pb-16 sm:px-6 lg:px-8"
    >
      <div
        id="hero-frame"
        className="relative mx-auto w-full max-w-5xl border border-white/[0.08] bg-[#0c0c10]/70 p-6 sm:p-10 md:p-14 backdrop-blur-[2px]"
      >
        {/* Corner CAD ticks */}
        <span aria-hidden="true" className="absolute -top-px -left-px h-3 w-3 border-t border-l border-[#3b82f6]" />
        <span aria-hidden="true" className="absolute -top-px -right-px h-3 w-3 border-t border-r border-[#8b5cf6]" />
        <span aria-hidden="true" className="absolute -bottom-px -left-px h-3 w-3 border-b border-l border-[#22c55e]" />
        <span aria-hidden="true" className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-[#f97316]" />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div
            id="hero-badge"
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

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="mb-3 flex items-center gap-1.5 font-mono text-xs text-zinc-400">
            <MapPin className="h-3.5 w-3.5 text-[#06b6d4]" aria-hidden="true" />
            <span>{profile.location}</span>
          </p>

          <h1
            id="hero-name"
            className="text-4xl font-semibold tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[4.75rem] lg:leading-[1.05]"
          >
            {profile.name}
          </h1>

          <div id="hero-tagline" className="mt-5 space-y-3">
            <p className="font-mono text-xs tracking-wide text-[#06b6d4] sm:text-sm">
              {profile.titleLine}
            </p>
            <p className="max-w-2xl text-lg font-medium leading-snug text-zinc-200 sm:text-xl">
              &ldquo;{profile.tagline}&rdquo;
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              {profile.heroIntro}
            </p>
          </div>
        </motion.div>

        <div
          id="hero-actions"
          className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 border border-[#3b82f6] bg-[#3b82f6]/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3b82f6]/25"
            >
              <span>View Projects</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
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
              className="inline-flex h-10 w-10 items-center justify-center border border-white/12 bg-white/[0.02] text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-10 w-10 items-center justify-center border border-white/12 bg-white/[0.02] text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={links.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LeetCode profile"
              className="inline-flex h-10 w-10 items-center justify-center border border-white/12 bg-white/[0.02] text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
