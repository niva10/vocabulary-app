/**
 * The shape of the curriculum: three tiers, twelve colour-coded levels, and the
 * content packs ("types") that a few Freedom levels are split into.
 *
 * This file is the single source of truth for the *structure*. The words that
 * fill it live in `vocabulary.ts`, keyed by the slugs defined here.
 */

export interface TypeSeed {
  slug: string;
  name: string;
}

export interface LevelSeed {
  slug: string;
  name: string;
  colorHex: string;
  /** Omitted for levels that are a single content set. */
  types?: TypeSeed[];
}

export interface TierSeed {
  slug: string;
  name: string;
  tagline: string;
  levels: LevelSeed[];
}

/** Builds the `pack-1 … pack-n` types that Dark Green, Turquoise and Indigo use. */
function packs(count: number): TypeSeed[] {
  return Array.from({ length: count }, (_, i) => ({
    slug: `pack-${i + 1}`,
    name: `Pack ${i + 1}`,
  }));
}

export const TAXONOMY: TierSeed[] = [
  {
    slug: "foundation",
    name: "Foundation",
    tagline: "Core vocabulary, building blocks",
    levels: [
      { slug: "red", name: "Red", colorHex: "#E5484D" },
      { slug: "orange", name: "Orange", colorHex: "#F76B15" },
      { slug: "pink", name: "Pink", colorHex: "#E93D82" },
      { slug: "yellow", name: "Yellow", colorHex: "#F5D90A" },
    ],
  },
  {
    slug: "flow",
    name: "Flow",
    tagline: "Conversational fluency",
    levels: [
      { slug: "light-blue", name: "Light Blue", colorHex: "#68DDFD" },
      { slug: "blue", name: "Blue", colorHex: "#0090FF" },
      { slug: "lime", name: "Lime", colorHex: "#BDEE63" },
      { slug: "green", name: "Green", colorHex: "#30A46C" },
    ],
  },
  {
    slug: "freedom",
    name: "Freedom",
    tagline: "Native-level mastery, multiple content packs",
    levels: [
      { slug: "dark-green", name: "Dark Green", colorHex: "#1B5E20", types: packs(4) },
      { slug: "turquoise", name: "Turquoise", colorHex: "#12A594", types: packs(4) },
      { slug: "indigo", name: "Indigo", colorHex: "#3E63DD", types: packs(6) },
      { slug: "purple", name: "Purple", colorHex: "#8E4EC6" },
    ],
  },
];
