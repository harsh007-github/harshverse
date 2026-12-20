import { useEffect, useRef } from "react";
import { Command } from "lucide-react";
import { useAgentTelemetry } from "../../agents/AgentContext";

const NAV_ITEMS = [
  { id: "about", label: "About" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "CP" },
  { id: "contact", label: "Contact" },
];

interface FloatingNavProps {
  onOpenPalette: () => void;
}

export function FloatingNav({ onOpenPalette }: FloatingNavProps) {
  const { activeSection } = useAgentTelemetry();
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const bar = progressBarRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const scrollHeight = doc.scrollHeight - doc.clientHeight;
      const progress = scrollHeight > 0 ? Math.min(1, Math.max(0, scrollTop / scrollHeight)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <>
      {/* Scroll progress indicator */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-white/[0.04]"
      >
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-r from-[#3b82f6] via-[#8b5cf6] to-[#22c55e] transition-transform duration-100 origin-left will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Floating compact navigation pill */}
      <header className="fixed top-4 left-1/2 z-40 -translate-x-1/2">
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 border border-white/12 bg-[#0e0e12]/85 px-2 py-1.5 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
        >
          <a
            href="#hero"
            className="px-2 py-1 font-mono text-xs font-medium tracking-tight text-zinc-100 hover:text-white"
            aria-label="Back to top"
          >
            HK<span className="text-[#3b82f6]">.</span>
          </a>

          <span className="mx-1 h-4 w-px bg-white/10 hidden sm:block" aria-hidden="true" />

          <div className="hidden items-center gap-0.5 sm:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`px-2.5 py-1 text-xs transition-colors ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          <span className="mx-1 h-4 w-px bg-white/10" aria-hidden="true" />

          <button
            type="button"
            onClick={onOpenPalette}
            className="inline-flex items-center gap-1.5 border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
            aria-label="Open command palette"
          >
            <Command className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">K</span>
          </button>
        </nav>
      </header>
    </>
  );
}