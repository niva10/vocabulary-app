import { findTaxonomyTree, type LevelWithTypes } from "@/lib/repositories/taxonomy.repository";
import type { LevelDto, TaxonomyDto, TypeDto } from "@/types/taxonomy";

/**
 * Turns database rows into the DTOs the API and the UI speak.
 *
 * These mappers are the boundary: Prisma types stop here and never reach a
 * route handler or a React component. That is what lets the schema evolve
 * (rename a column, add a field) without touching the API contract.
 */

export function toTypeDto(type: { slug: string; name: string }): TypeDto {
  return { slug: type.slug, name: type.name };
}

export function toLevelDto(level: LevelWithTypes): LevelDto {
  return {
    slug: level.slug,
    name: level.name,
    colorHex: level.colorHex,
    types: level.types.map(toTypeDto),
  };
}

/**
 * The full tier -> level -> type tree.
 *
 * Returned in one call rather than as three endpoints: the dropdowns cascade,
 * so the client needs the entire tree before it can render anything. Three
 * round-trips to build one widget would be a waterfall for no benefit.
 */
export async function getTaxonomy(): Promise<TaxonomyDto> {
  const tiers = await findTaxonomyTree();

  return tiers.map((tier) => ({
    slug: tier.slug,
    name: tier.name,
    tagline: tier.tagline,
    levels: tier.levels.map(toLevelDto),
  }));
}
