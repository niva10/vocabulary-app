"use client";

import { Button } from "@/components/ui/Button";

interface DeckControlsProps {
  index: number;
  total: number;
  onNext: () => void;
  onShuffle: () => void;
}

export function DeckControls({ index, total, onNext, onShuffle }: DeckControlsProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm tabular-nums text-ink-soft" aria-live="polite">
        Card {index + 1} of {total}
      </p>

      <div className="flex gap-2">
        <Button variant="secondary" onClick={onShuffle} disabled={total < 2}>
          Shuffle
        </Button>
        <Button variant="primary" onClick={onNext} disabled={total < 2}>
          Next
        </Button>
      </div>
    </div>
  );
}
