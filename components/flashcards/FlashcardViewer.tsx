"use client";

import { useEffect } from "react";
import { DeckControls } from "@/components/flashcards/DeckControls";
import { Flashcard } from "@/components/flashcards/Flashcard";
import { useDeck } from "@/hooks/useDeck";
import type { CardDto } from "@/types/taxonomy";

interface FlashcardViewerProps {
  cards: CardDto[];
  accentColor: string;
}

/** The study surface: one card at a time, plus Next and Shuffle. */
export function FlashcardViewer({ cards, accentColor }: FlashcardViewerProps) {
  const { current, index, total, flipped, flip, next, reshuffle } = useDeck(cards);

  // Keyboard shortcuts for studying without reaching for the mouse.
  // Space and Enter are already handled by the card's own <button>.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        next();
      } else if (event.key.toLowerCase() === "s") {
        reshuffle();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, reshuffle]);

  if (!current) return null;

  return (
    <div className="flex flex-col gap-5">
      <Flashcard
        card={current}
        flipped={flipped}
        accentColor={accentColor}
        onFlip={flip}
      />

      <DeckControls index={index} total={total} onNext={next} onShuffle={reshuffle} />

      <p className="text-center text-xs text-ink-soft/70">
        Space to flip · → for next · S to shuffle
      </p>
    </div>
  );
}
