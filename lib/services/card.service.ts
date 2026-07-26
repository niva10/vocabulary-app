import { findCardsForLeaf } from "@/lib/repositories/card.repository";
import { findLevelBySlug } from "@/lib/repositories/taxonomy.repository";
import { BadRequestError, NotFoundError } from "@/lib/http/api-error";
import { toLevelDto, toTypeDto } from "@/lib/services/taxonomy.service";
import type { DeckDto } from "@/types/taxonomy";

/**
 * Resolves a (level, type) pair to a leaf node and returns its deck.
 *
 * All the validation that matters here is semantic — "does this level exist",
 * "does it have content packs", "is this the right pack" — and only the
 * database can answer it. That is why there is no schema-validation library:
 * it could only check that the parameters are strings, which we already know.
 *
 * @throws BadRequestError  the parameters don't describe a valid leaf node
 * @throws NotFoundError    the level or type doesn't exist
 */
export async function getDeck(
  levelSlug: string | null,
  typeSlug: string | null
): Promise<DeckDto> {
  if (!levelSlug) {
    throw new BadRequestError("Query parameter 'level' is required.");
  }

  const level = await findLevelBySlug(levelSlug);
  if (!level) {
    throw new NotFoundError(`No level with slug '${levelSlug}'.`);
  }

  const hasContentPacks = level.types.length > 0;

  // A level either is a leaf or has leaves — asking for the wrong one is a
  // malformed request (400), not a missing resource (404).
  if (hasContentPacks && !typeSlug) {
    throw new BadRequestError(
      `Level '${levelSlug}' is split into content packs, so 'type' is required.`
    );
  }
  if (!hasContentPacks && typeSlug) {
    throw new BadRequestError(`Level '${levelSlug}' has no content packs.`);
  }

  const type = typeSlug ? level.types.find((t) => t.slug === typeSlug) : undefined;
  if (typeSlug && !type) {
    throw new NotFoundError(`Level '${levelSlug}' has no content pack '${typeSlug}'.`);
  }

  const cards = await findCardsForLeaf(level.id, type?.id ?? null);

  // An empty deck is a 200, not a 404: the leaf node exists, it just has no
  // cards yet. "Not found" and "found, but empty" are different answers.
  return {
    level: toLevelDto(level),
    type: type ? toTypeDto(type) : null,
    cards: cards.map((card) => ({
      id: card.id,
      hebrew: card.hebrew,
      english: card.english,
    })),
  };
}
