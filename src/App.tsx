import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AgentProvider, useAgentEngine } from "./agents/AgentContext";
import { CursorLayer } from "./agents/CursorLayer";
import { FloatingNav } from "./components/nav/FloatingNav";
import { AgentActivityLog } from "./components/log/AgentActivityLog";
import { HeroSection } from "./components/sections/HeroSection";
import { AboutSection } from "./components/sections/AboutSection";
import { EducationSection } from "./components/sections/EducationSection";
import { SkillsSection } from "./components/sections/SkillsSection";
import { ProjectsSection } from "./components/sections/ProjectsSection";
import { AchievementsSection } from "./components/sections/AchievementsSection";
import { LeadershipSection } from "./components/sections/LeadershipSection";
import { ContactSection } from "./components/sections/ContactSection";
import { heroSequence } from "./sequences/hero";

const CommandPalette = lazy(() =>
  import("./components/nav/CommandPalette").then((m) => ({ default: m.CommandPalette }))
);

function PortfolioShell() {
  const { controller } = useAgentEngine();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const replayTimerRef = useRef<number | null>(null);

  const handleReplayHero = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    controller.cancel();
    controller.resetSection("hero");

    replayTimerRef.current = window.setTimeout(() => {
      replayTimerRef.current = null;
      void controller.runSequence(heroSequence, true);
    }, 180);
  }, [controller]);

  useEffect(() => {
    return () => {
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current);
        replayTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0a0a0c] bg-grid-pattern">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-noise-overlay" />

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <FloatingNav onOpenPalette={() => setPaletteOpen(true)} />
      <CursorLayer />

      <main id="main-content" className="relative z-10">
        <HeroSection onReplay={handleReplayHero} />
        <AboutSection />
        <EducationSection />
        <SkillsSection />
        <ProjectsSection />
        <AchievementsSection />
        <LeadershipSection />
        <ContactSection />
      </main>

      <AgentActivityLog />

      <Suspense fallback={null}>
        {paletteOpen ? (
          <CommandPalette
            open={paletteOpen}
            onClose={() => setPaletteOpen(false)}
            onReplayHero={handleReplayHero}
          />
        ) : null}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <AgentProvider>
      <PortfolioShell />
    </AgentProvider>
  );
}