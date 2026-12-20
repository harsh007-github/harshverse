import { useCallback, useSyncExternalStore } from "react";
import { useAgentEngine } from "../agents/AgentContext";
import type { TargetBuildSnapshot } from "../agents/types";

export function useBuildTarget<T extends HTMLElement = HTMLElement>(targetId: string) {
  const { controller } = useAgentEngine();

  const subscribe = useCallback(
    (onStoreChange: () => void) => controller.subscribeTarget(targetId, onStoreChange),
    [controller, targetId]
  );

  const getSnapshot = useCallback(
    (): TargetBuildSnapshot => controller.getTargetState(targetId),
    [controller, targetId]
  );

  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const ref = useCallback(
    (el: T | null) => {
      controller.registerTarget(targetId, el);
    },
    [controller, targetId]
  );

  return {
    ref,
    snapshot,
    state: snapshot.state,
    progress: snapshot.progress,
    subStep: snapshot.subStep,
    isBuilt: snapshot.built || snapshot.state === "built" || snapshot.state === "reviewed",
    isActive: snapshot.state === "active",
    isReviewed: snapshot.reviewed,
  };
}