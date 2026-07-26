"use client";

import { useEffect, useState } from "react";
import { fetchDeck } from "@/lib/api/client";
import type { CardDto } from "@/types/taxonomy";

interface UseCardsResult {
  cards: CardDto[];
  loading: boolean;
  error: string | null;
}

/** Stable reference, so consumers don't see a "new" empty deck every render. */
const NO_CARDS: CardDto[] = [];

/** Identifies the leaf node being studied; `null` when the selection is incomplete. */
function leafKey(levelSlug: string | null, typeSlug: string | null): string | null {
  return levelSlug ? `${levelSlug}/${typeSlug ?? ""}` : null;
}

/**
 * Loads the deck for the selected leaf node.
 *
 * The result is stored *with the key it belongs to*, and read back only when
 * that key still matches the current selection. That does two jobs at once:
 * `loading` is derived rather than set (no extra render), and a response for a
 * level the user has already navigated away from can never be displayed.
 *
 * The AbortController then stops the stale request from doing needless work.
 */
export function useCards(
  levelSlug: string | null,
  typeSlug: string | null
): UseCardsResult {
  const key = leafKey(levelSlug, typeSlug);

  const [result, setResult] = useState<{
    key: string;
    cards: CardDto[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!key || !levelSlug) return;

    const controller = new AbortController();

    fetchDeck(levelSlug, typeSlug, controller.signal)
      .then((deck) => setResult({ key, cards: deck.cards, error: null }))
      .catch((cause: unknown) => {
        // A cancelled request isn't a failure — a newer one has taken over.
        if (controller.signal.aborted) return;
        setResult({
          key,
          cards: NO_CARDS,
          error: cause instanceof Error ? cause.message : "Could not load cards.",
        });
      });

    return () => controller.abort();
  }, [key, levelSlug, typeSlug]);

  const isCurrent = result !== null && result.key === key;

  return {
    cards: isCurrent ? result.cards : NO_CARDS,
    loading: key !== null && !isCurrent,
    error: isCurrent ? result.error : null,
  };
}
