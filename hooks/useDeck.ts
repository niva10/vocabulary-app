"use client";

import { useCallback, useState } from "react";
import { shuffle } from "@/lib/utils/shuffle";
import type { CardDto } from "@/types/taxonomy";

interface UseDeckResult {
  current: CardDto | null;
  index: number;
  total: number;
  flipped: boolean;
  flip: () => void;
  next: () => void;
  reshuffle: () => void;
}

/**
 * Everything about studying a deck: which card is showing, whether it is
 * flipped, and how to move through it.
 *
 * Kept out of the components so the viewer stays presentational — and so this
 * logic can be read, reasoned about and tested on its own.
 */
export function useDeck(cards: CardDto[]): UseDeckResult {
  const [order, setOrder] = useState<CardDto[]>(cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [source, setSource] = useState(cards);

  // A new deck arrived (the user picked a different level or pack), so reset.
  // Adjusting state during render rather than in an effect: React re-runs this
  // component immediately without painting the stale deck first, so there is no
  // flicker and no wasted commit.
  if (source !== cards) {
    setSource(cards);
    setOrder(cards);
    setIndex(0);
    setFlipped(false);
  }

  const flip = useCallback(() => setFlipped((value) => !value), []);

  // Wraps around, so a deck can be studied in a loop.
  const next = useCallback(() => {
    setFlipped(false);
    setIndex((value) => (order.length === 0 ? 0 : (value + 1) % order.length));
  }, [order.length]);

  const reshuffle = useCallback(() => {
    setOrder((value) => shuffle(value));
    setIndex(0);
    setFlipped(false);
  }, []);

  return {
    current: order[index] ?? null,
    index,
    total: order.length,
    flipped,
    flip,
    next,
    reshuffle,
  };
}
