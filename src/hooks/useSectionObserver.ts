import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAgentEngine } from "../agents/AgentContext";
import type { SectionSequence } from "../agents/types";

const DWELL_MS = 80;

export function useSectionObserver(sequence: SectionSequence, threshold = 0.2) {
  const ref = useRef<HTMLElement>(null);
  const wasIntersectingRef = useRef(false);
  const dwellTimerRef = useRef<number | null>(null);
  const { controller } = useAgentEngine();
  const [isInView, setIsInView] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  // Register section action targets before paint so live mode starts cleanly in "pending"
  useLayoutEffect(() => {
    controller.registerSection(sequence);
  }, [controller, sequence]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const clearDwellTimer = () => {
      if (dwellTimerRef.current !== null) {
        window.clearTimeout(dwellTimerRef.current);
        dwellTimerRef.current = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting);

        if (entry.isIntersecting) {
          wasIntersectingRef.current = true;
          setHasEntered(true);
          controller.setActiveSection(sequence.id);
          clearDwellTimer();
          dwellTimerRef.current = window.setTimeout(() => {
            dwellTimerRef.current = null;
            void controller.runSequence(sequence);
          }, DWELL_MS);
        } else {
          clearDwellTimer();
          if (wasIntersectingRef.current) {
            wasIntersectingRef.current = false;
            controller.notifySectionExit(sequence.id);
          }
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => {
      clearDwellTimer();
      wasIntersectingRef.current = false;
      observer.disconnect();
    };
  }, [controller, sequence, threshold]);

  return { ref, isInView, hasEntered };
}