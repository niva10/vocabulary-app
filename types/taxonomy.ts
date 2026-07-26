/**
 * DTOs shared by the server and the browser.
 *
 * These are the *only* shapes that cross the service boundary. Prisma's own
 * generated types never leave `lib/services` — that keeps the database schema
 * free to change without breaking the API contract or the UI.
 */

export interface TypeDto {
  slug: string;
  name: string;
}

export interface LevelDto {
  slug: string;
  name: string;
  colorHex: string;
  /** Empty for levels that have no content packs. */
  types: TypeDto[];
}

export interface TierDto {
  slug: string;
  name: string;
  tagline: string;
  levels: LevelDto[];
}

/** The full taxonomy tree — everything the three dropdowns need, in one shape. */
export type TaxonomyDto = TierDto[];

export interface CardDto {
  id: number;
  hebrew: string;
  english: string;
}

/** The response of `GET /api/cards` — the resolved leaf node plus its deck. */
export interface DeckDto {
  level: LevelDto;
  type: TypeDto | null;
  cards: CardDto[];
}

/** Success envelope used by every endpoint. */
export interface ApiSuccess<T> {
  data: T;
}

/** Error envelope used by every endpoint. */
export interface ApiFailure {
  error: { code: string; message: string };
}
