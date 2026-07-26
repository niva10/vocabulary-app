"use client";

import { useState } from "react";
import { FlashcardViewer } from "@/components/flashcards/FlashcardViewer";
import { TaxonomyPicker } from "@/components/flashcards/TaxonomyPicker";
import { Message } from "@/components/feedback/Message";
import { useCards } from "@/hooks/useCards";
import type { TaxonomyDto } from "@/types/taxonomy";

interface StudySessionProps {
  taxonomy: TaxonomyDto;
}

/**
 * The only stateful component in the app.
 *
 * The taxonomy arrives as a prop, already rendered on the server — see
 * `app/page.tsx`. Cards are fetched from `/api/cards` because *that* part is
 * driven by user interaction, which the server cannot know about in advance.
 * Everything below this component is presentational.
 */
export function StudySession({ taxonomy }: StudySessionProps) {
  const [tierSlug, setTierSlug] = useState<string | null>(null);
  const [levelSlug, setLevelSlug] = useState<string | null>(null);
  const [typeSlug, setTypeSlug] = useState<string | null>(null);

  const tier = taxonomy.find((t) => t.slug === tierSlug) ?? null;
  const level = tier?.levels.find((l) => l.slug === levelSlug) ?? null;
  const needsType = (level?.types.length ?? 0) > 0;

  // A leaf node is only selected once the level *and*, where required, the
  // content pack are chosen. Until then there is nothing to fetch.
  const isLeafSelected = Boolean(level) && (!needsType || Boolean(typeSlug));

  const { cards, loading, error } = useCards(
    isLeafSelected ? levelSlug : null,
    needsType ? typeSlug : null
  );

  // Cascade rules: a broader choice always invalidates the narrower ones.
  function handleTierChange(slug: string) {
    setTierSlug(slug || null);
    setLevelSlug(null);
    setTypeSlug(null);
  }

  function handleLevelChange(slug: string) {
    setLevelSlug(slug || null);
    setTypeSlug(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <TaxonomyPicker
        taxonomy={taxonomy}
        tier={tier}
        level={level}
        typeSlug={typeSlug}
        onTierChange={handleTierChange}
        onLevelChange={handleLevelChange}
        onTypeChange={(slug) => setTypeSlug(slug || null)}
      />

      {!isLeafSelected && (
        <Message
          title={needsType ? "Almost there" : "Pick a deck to begin"}
          body={
            needsType
              ? `${level?.name} is split into content packs — choose one to start studying.`
              : "Choose a tier and a level, and your flashcards will appear here."
          }
        />
      )}

      {isLeafSelected && loading && <Message title="Loading cards…" body="One moment." />}

      {isLeafSelected && !loading && error && (
        <Message tone="error" title="Could not load cards" body={error} />
      )}

      {isLeafSelected && !loading && !error && cards.length === 0 && (
        <Message
          title="This deck is empty"
          body="There are no cards here yet. Try another level or pack."
        />
      )}

      {isLeafSelected && !loading && !error && cards.length > 0 && level && (
        <FlashcardViewer cards={cards} accentColor={level.colorHex} />
      )}
    </div>
  );
}
