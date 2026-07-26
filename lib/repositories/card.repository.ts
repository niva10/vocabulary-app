import { prisma } from "@/lib/db/prisma";

/**
 * Data access for cards. Queries only.
 *
 * Note there is exactly one query for every leaf node in the taxonomy: passing
 * `typeId: null` selects the deck of a level that has no content packs. That
 * uniformity is the payoff of making `Card.typeId` nullable in the schema.
 */
export function findCardsForLeaf(levelId: number, typeId: number | null) {
  return prisma.card.findMany({
    where: { levelId, typeId },
    orderBy: { id: "asc" },
  });
}
