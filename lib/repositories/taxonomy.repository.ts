import { prisma } from "@/lib/db/prisma";

/**
 * Data access for the taxonomy. Queries only — no business rules, no shaping.
 * Everything here returns Prisma models; turning those into DTOs is the
 * service layer's job.
 */

/** The whole tree, ordered for display at every level. */
export function findTaxonomyTree() {
  return prisma.tier.findMany({
    orderBy: { position: "asc" },
    include: {
      levels: {
        orderBy: { position: "asc" },
        include: { types: { orderBy: { position: "asc" } } },
      },
    },
  });
}

/** A single level plus its content packs, looked up by its public slug. */
export function findLevelBySlug(slug: string) {
  return prisma.level.findUnique({
    where: { slug },
    include: { types: { orderBy: { position: "asc" } } },
  });
}

export type TaxonomyTree = Awaited<ReturnType<typeof findTaxonomyTree>>;
export type LevelWithTypes = NonNullable<Awaited<ReturnType<typeof findLevelBySlug>>>;
