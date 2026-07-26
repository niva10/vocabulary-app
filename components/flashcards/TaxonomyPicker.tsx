"use client";

import { Select } from "@/components/ui/Select";
import type { LevelDto, TaxonomyDto, TierDto } from "@/types/taxonomy";

interface TaxonomyPickerProps {
  taxonomy: TaxonomyDto;
  tier: TierDto | null;
  level: LevelDto | null;
  typeSlug: string | null;
  onTierChange: (slug: string) => void;
  onLevelChange: (slug: string) => void;
  onTypeChange: (slug: string) => void;
}

/**
 * The three cascading dropdowns. Fully controlled and presentational — the
 * cascade *rules* live in StudySession, this only renders the current state.
 */
export function TaxonomyPicker({
  taxonomy,
  tier,
  level,
  typeSlug,
  onTierChange,
  onLevelChange,
  onTypeChange,
}: TaxonomyPickerProps) {
  // Only levels with content packs get a third dropdown; for every other level
  // the choice of tier + level is already a leaf node.
  const hasContentPacks = (level?.types.length ?? 0) > 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select
        id="tier"
        label="Tier"
        placeholder="Choose a tier"
        value={tier?.slug ?? ""}
        onChange={onTierChange}
        options={taxonomy.map((option) => ({
          value: option.slug,
          label: option.name,
        }))}
      />

      <Select
        id="level"
        label="Level"
        placeholder={tier ? "Choose a level" : "Pick a tier first"}
        value={level?.slug ?? ""}
        disabled={!tier}
        onChange={onLevelChange}
        options={(tier?.levels ?? []).map((option) => ({
          value: option.slug,
          label: option.name,
        }))}
      />

      {hasContentPacks && (
        <div className="sm:col-span-2">
          <Select
            id="type"
            label="Content pack"
            placeholder="Choose a pack"
            value={typeSlug ?? ""}
            onChange={onTypeChange}
            options={(level?.types ?? []).map((option) => ({
              value: option.slug,
              label: option.name,
            }))}
          />
        </div>
      )}

      {tier && (
        <p className="text-sm text-ink-soft sm:col-span-2">{tier.tagline}</p>
      )}
    </div>
  );
}
