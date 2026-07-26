"use client";

import type { CardDto } from "@/types/taxonomy";

interface FlashcardProps {
  card: CardDto;
  flipped: boolean;
  accentColor: string;
  onFlip: () => void;
}

const FACE =
  "absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl " +
  "border border-line bg-surface p-8 text-center shadow-lg backface-hidden";

/**
 * The card itself: Hebrew on the front, English on the back.
 *
 * It is a real `<button>`, so focus, Enter and Space all work without any
 * keyboard handling of our own — the common `<div onClick>` version has to
 * reimplement all of that and usually gets it wrong.
 */
export function Flashcard({ card, flipped, accentColor, onFlip }: FlashcardProps) {
  return (
    <button
      type="button"
      onClick={onFlip}
      aria-pressed={flipped}
      aria-label={flipped ? "Show the Hebrew word" : "Reveal the English translation"}
      className="group block w-full cursor-pointer perspective-distant focus:outline-none"
    >
      <div
        className={`relative h-64 w-full transition-transform duration-500 ease-out transform-3d
                    motion-reduce:transition-none sm:h-72
                    ${flipped ? "rotate-y-180" : ""}`}
      >
        {/* Front — the prompt */}
        <div className={FACE}>
          <span className="text-xs font-semibold uppercase tracking-widest text-ink-soft">
            Hebrew
          </span>
          <span
            lang="he"
            dir="rtl"
            className="text-4xl leading-tight font-semibold text-ink sm:text-5xl"
          >
            {card.hebrew}
          </span>
          <span className="mt-2 text-xs text-ink-soft/70">Tap to reveal</span>
        </div>

        {/* Back — the answer. Pre-rotated so it faces the user once flipped. */}
        <div className={`${FACE} rotate-y-180`} style={{ borderColor: accentColor }}>
          <span className="text-xs font-semibold uppercase tracking-widest text-ink-soft">
            English
          </span>
          <span className="text-2xl leading-snug font-medium text-balance text-ink sm:text-3xl">
            {card.english}
          </span>
        </div>
      </div>
    </button>
  );
}
