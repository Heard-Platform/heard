import { useEffect, useState } from "react";
import { api } from "../utils/api";
import {
  INTERACTION_EVENT_TYPES,
  isPhysicalInteraction,
} from "../utils/first-interaction";

export function useTrackFirstInteraction(userId: string | undefined) {
  const [firstInteractionMs, setFirstInteractionMs] =
    useState<number | null>(null);
  const hasInteracted = firstInteractionMs !== null;

  useEffect(() => {
    if (hasInteracted) return;

    const handleEvent = (event: Event) => {
      if (!isPhysicalInteraction(event)) return;
      const msSincePageLoad = Math.round(performance.now());
      console.log(`First interaction detected at ${msSincePageLoad}ms, of type ${event.type}`);
      setFirstInteractionMs((current) => current ?? msSincePageLoad);
    };

    INTERACTION_EVENT_TYPES.forEach((type) =>
      window.addEventListener(type, handleEvent, true),
    );
    return () =>
      INTERACTION_EVENT_TYPES.forEach((type) =>
        window.removeEventListener(type, handleEvent, true),
      );
  }, [hasInteracted]);

  useEffect(() => {
    if (userId && firstInteractionMs !== null) {
      console.log(`Tracking first interaction for user ${userId} at ${firstInteractionMs}ms`);
      api.trackTimedEvent("first_interaction", firstInteractionMs);
    }
  }, [userId, firstInteractionMs]);
}
