import { useEffect, useRef, useState } from "react";
import { useAgent } from "../agents/AgentContext";
import type { SectionSequence } from "../agents/types";

export function useSectionObserver(sequence: SectionSequence, threshold = 0.2) {
  const ref = useRef<HTMLElement>(null);
  const { controller } = useAgent();
  const [isInView, setIsInView] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEntered(true);
          controller.setActiveSection(sequence.id);
          void controller.runSequence(sequence);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [controller, sequence, threshold]);

  return { ref, isInView, hasEntered };
}
