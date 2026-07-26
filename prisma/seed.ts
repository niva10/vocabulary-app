/**
 * Seeds the taxonomy structure and the vocabulary into Postgres.
 *
 * Idempotent: safe to run any number of times.
 *  - Tiers / levels / types are `upsert`ed on their unique slugs.
 *  - Cards have no natural key, so each leaf's deck is deleted and recreated.
 *
 * Run with: npm run db:seed
 */

import { PrismaClient } from "@prisma/client";
import { TAXONOMY } from "./data/taxonomy";
import { VOCABULARY } from "./data/vocabulary";

const prisma = new PrismaClient();

async function seedTaxonomy() {
  for (const [tierIndex, tier] of TAXONOMY.entries()) {
    const { id: tierId } = await prisma.tier.upsert({
      where: { slug: tier.slug },
      update: { name: tier.name, tagline: tier.tagline, position: tierIndex + 1 },
      create: {
        slug: tier.slug,
        name: tier.name,
        tagline: tier.tagline,
        position: tierIndex + 1,
      },
    });

    for (const [levelIndex, level] of tier.levels.entries()) {
      const { id: levelId } = await prisma.level.upsert({
        where: { slug: level.slug },
        update: {
          name: level.name,
          colorHex: level.colorHex,
          position: levelIndex + 1,
          tierId,
        },
        create: {
          slug: level.slug,
          name: level.name,
          colorHex: level.colorHex,
          position: levelIndex + 1,
          tierId,
        },
      });

      for (const [typeIndex, type] of (level.types ?? []).entries()) {
        await prisma.type.upsert({
          where: { levelId_slug: { levelId, slug: type.slug } },
          update: { name: type.name, position: typeIndex + 1 },
          create: {
            slug: type.slug,
            name: type.name,
            position: typeIndex + 1,
            levelId,
          },
        });
      }
    }
  }
}

async function seedVocabulary() {
  for (const leaf of VOCABULARY) {
    const level = await prisma.level.findUnique({
      where: { slug: leaf.level },
      include: { types: true },
    });

    // Fail loudly rather than silently creating an empty deck: a typo in
    // vocabulary.ts should stop the seed, not ship a broken level.
    if (!level) {
      throw new Error(`Unknown level slug "${leaf.level}" in vocabulary.ts`);
    }

    let typeId: number | null = null;
    if (leaf.type) {
      const type = level.types.find((t) => t.slug === leaf.type);
      if (!type) {
        throw new Error(`Level "${leaf.level}" has no type "${leaf.type}"`);
      }
      typeId = type.id;
    } else if (level.types.length > 0) {
      throw new Error(`Level "${leaf.level}" has content packs, so a type is required`);
    }

    // Replace the deck for this leaf so re-running never duplicates cards.
    await prisma.$transaction([
      prisma.card.deleteMany({ where: { levelId: level.id, typeId } }),
      prisma.card.createMany({
        data: leaf.pairs.map((pair) => ({
          hebrew: pair.hebrew,
          english: pair.english,
          levelId: level.id,
          typeId,
        })),
      }),
    ]);
  }
}

async function main() {
  console.log("Seeding taxonomy…");
  await seedTaxonomy();

  console.log("Seeding vocabulary…");
  await seedVocabulary();

  const [tiers, levels, types, cards] = await Promise.all([
    prisma.tier.count(),
    prisma.level.count(),
    prisma.type.count(),
    prisma.card.count(),
  ]);
  console.log(
    `Done. ${tiers} tiers, ${levels} levels, ${types} types, ${cards} cards.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
