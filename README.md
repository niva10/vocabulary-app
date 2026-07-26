# Hebrew ↔ English Flashcards

A flashcard app for studying Hebrew vocabulary, organised by the Citizen Café
curriculum: **tier → level → content pack**. Pick a combination, then flip
between the Hebrew prompt and the English answer.

**Live:** https://vocabulary-app-sooty-psi.vercel.app

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Prisma and
PostgreSQL on Neon.

---

## Running it locally

```bash
npm install
cp .env.example .env        # then fill in your two Neon connection strings
npx prisma migrate deploy   # create the tables
npm run db:seed             # load the taxonomy and ~230 vocabulary pairs
npm run dev
```

`.env` needs **two** connection strings, and the difference matters:

| Variable | Neon endpoint | Used by | Why |
| --- | --- | --- | --- |
| `DATABASE_URL` | pooled (`-pooler` in the host) | the app at runtime | Serverless functions open many short-lived connections. PgBouncer multiplexes them onto a few real Postgres ones, so we never exhaust the connection limit. |
| `DIRECT_URL` | direct | `prisma migrate` | Migrations need advisory locks and DDL inside a real session, which PgBouncer's transaction mode cannot hold. |

Useful scripts: `npm run typecheck`, `npm run lint`, `npm run db:studio`.

---

## Data model

```
Tier ──< Level ──< Type ──< Card
              └──────────────┘
```

```prisma
model Card {
  hebrew  String
  english String
  levelId Int      // always
  typeId  Int?     // null when the level has no content packs
}
```

**The central decision: `Card.typeId` is nullable.** A card always belongs to a
level, and *optionally* to a content pack. That makes every leaf node of the
taxonomy — the thing a learner actually studies — expressible the same way,
`(levelId, typeId | null)`. The result is exactly **one** card query in the
whole application, with no branching between typed and untyped levels:

```ts
prisma.card.findMany({ where: { levelId, typeId } })
```

**The alternative I rejected:** give every level a synthetic "Default" type so
`typeId` could be non-null. It unifies the query too, but it invents 15 rows
that exist only to satisfy the schema, and the UI would then need a rule to hide
them. Nullable `typeId` models the real curriculum; fake types model the code's
convenience.

Other choices worth naming:

- **Slugs, not IDs, in the API** (`?level=dark-green`). Readable, stable, and it
  keeps the public contract independent of autoincrement primary keys.
  `Type.slug` is unique *per level* (`@@unique([levelId, slug])`) — every typed
  level has its own `pack-1`, which is correct rather than a collision.
- **`colorHex` lives on `Level`.** The taxonomy is colour-coded by definition, so
  the colour is data. The frontend never ships a hardcoded `{ "Red": "#…" }` map
  that could drift from the database.
- **Explicit `position` columns.** The brief's order is meaningful
  (Red → Orange → Pink → Yellow); it must not depend on insertion order or
  alphabetics.
- **`onDelete: Cascade`.** A card has no meaning without its level.
- **Migrations, not `db push`.** `prisma/migrations/` is committed, so the schema
  has a reviewable history and any environment can be rebuilt with
  `prisma migrate deploy`.

**A gap I knowingly left open:** nothing at the database level stops a card's
`typeId` from pointing at a type that belongs to a *different* level. See
"With more time" below.

Seeded contents: 3 tiers, 12 levels, 14 content packs, 230 cards across 23 leaf
nodes. The vocabulary was generated offline with an AI assistant and pasted into
`prisma/data/vocabulary.ts`; there are no LLM calls in the app. Hebrew is written
with nikud, and difficulty scales across the tiers — Foundation is concrete and
high-frequency, Freedom is idiomatic, abstract and register-aware.

---

## Architecture

```
app/api/*/route.ts   HTTP only — read the request, call a service, return a Response
lib/services/        business rules, and the mapping from database rows to DTOs
lib/repositories/    Prisma queries, nothing else
```

The rule that makes three layers worth having: **Prisma types never escape the
service layer, and `Request`/`Response` never enter it.** No layer exists that
can't be described in one sentence — which is why there is no separate mapper or
DTO-assembler layer.

**Server Components and the API do different jobs.** `app/page.tsx` is a Server
Component and calls `getTaxonomy()` **directly**, not via `fetch('/api/taxonomy')`
— a server calling its own HTTP endpoint is a round-trip to itself, and Next's
docs name it as an anti-pattern. So the dropdowns arrive already rendered in the
HTML, with no spinner. The cards, which depend on what the user clicks, come from
the API. Both paths reuse the same service.

On the client, `StudySession` is the only stateful component; everything beneath
it is presentational and prop-driven. Two hooks keep logic out of the markup:
`useDeck` (index, flip, next, shuffle) and `useCards` (fetching).

---

## API

Every response uses one of two envelopes — `{ data }` or
`{ error: { code, message } }` — so the client has a single parsing path.

### `GET /api/taxonomy`

The full tier → level → type tree. `200`, or `500` if the database is unreachable.

One endpoint rather than three: the dropdowns cascade, so the client needs the
whole tree before it can render anything. Three round-trips to build one widget
would be a waterfall for no benefit.

### `GET /api/cards?level=<slug>&type=<slug>`

| Status | When |
| --- | --- |
| `200` | The deck, possibly an empty list |
| `400` | `level` missing; `type` sent for a level that has no packs; `type` omitted for a level that requires one |
| `404` | Unknown level, or a pack that doesn't exist on that level |
| `500` | Unexpected failure |

Two distinctions I was deliberate about:

- **`400` vs `404`.** Asking for a pack on a level that has none is a *malformed
  request*, not a missing resource. The level exists; the question doesn't make
  sense.
- **An empty deck is `200`, not `404`.** The leaf node was found — it just has no
  cards yet. "Doesn't exist" and "exists but is empty" are different answers, and
  conflating them is the most common mistake in this kind of API.

Unexpected errors are logged server-side and returned as a generic message;
stack traces and raw Postgres errors never reach the browser.

---

## UX notes

- **The flip** uses Tailwind v4's built-in 3D utilities (`perspective-distant`,
  `transform-3d`, `backface-hidden`, `rotate-y-180`) — no custom CSS and no
  plugin, which keeps the "plain Tailwind only" constraint honest. 500ms
  `ease-out`, and `motion-reduce:transition-none` for users who ask for less
  motion.
- **The card is a real `<button>`**, so focus, Enter and Space work without any
  keyboard code of our own. `→` moves to the next card, `S` shuffles.
- **Native `<select>` elements** rather than a custom listbox: keyboard support,
  screen-reader semantics and the mobile platform picker all come for free.
- **Shuffle is Fisher–Yates**, not `sort(() => Math.random() - 0.5)` — the latter
  is measurably biased, because an inconsistent comparator breaks the sort's
  assumptions.
- **Race conditions are handled.** Switching levels quickly fires overlapping
  requests. `useCards` stores each result against the leaf it belongs to and
  reads it back only if that leaf is still selected, so a slow earlier response
  can never overwrite a newer one; an `AbortController` cancels the stale request.
- The level's own colour accents the revealed side of the card, so the UI
  reflects the taxonomy the learner is moving through.

---

## Trade-offs I made deliberately

- **Prisma 6, not 7.** Prisma 7 makes driver adapters mandatory and changes the
  client generator. Prisma 6 is the well-trodden path — plain connection string,
  far more matching documentation, fewer things to break on Vercel. Worth
  revisiting, but not on a first build.
- **No schema-validation library (Zod).** Zod validates *shape*: "is `level` a
  non-empty string?" But every rule that matters here is semantic and answerable
  only by the database — does this level exist, does it have packs, is this the
  right pack. Zod would have guarded the trivial part while the real validation
  stayed hand-written anyway, so it wouldn't have earned the dependency.
- **`useState` rather than URL search params.** Putting the selection in the URL
  would make sessions shareable and refresh-safe, but it needs a `<Suspense>`
  boundary around `useSearchParams` plus router wiring — real complexity for a
  study session nobody bookmarks.
- **No automated tests.** Given the time budget I put the effort into the data
  model, the API's error semantics and the UX instead. `useDeck`, `shuffle` and
  the leaf-node validation in `card.service.ts` are all pure and were written to
  be testable; that's where I'd start.

---

## With more time

- **Close the integrity gap** with a composite foreign key — `@@unique([id, levelId])`
  on `Type`, then relating `Card` on `[typeId, levelId]` — so the database itself
  guarantees a card's pack belongs to its level. Today the seed script is the
  only writer and it enforces this in application code.
- **Tests**: Vitest on `useDeck`, `shuffle` and the service's 400/404 rules.
- **Shareable sessions** via URL search params.
- **Progress tracking** — spaced repetition, "known" vs "still learning", which
  is the natural next feature for a learning app and the reason `Card` has a
  stable id.
- **Audio pronunciation** per card.
- A **reverse mode** (English prompt → Hebrew answer).

---

## Notes

- **`/` is prerendered at build time.** The taxonomy is read from the database
  during `next build`, so the page ships as static HTML and loads instantly. The
  trade-off: adding a level or pack needs a redeploy to appear, and the build
  requires database access. That's the right call for a curriculum that changes
  rarely; a frequently-edited taxonomy would want `use cache` with a revalidation
  tag instead. The card decks are always fetched live.
- Neon's free tier auto-suspends an idle database, so the very first request
  after a quiet period takes a second or two. The loading state covers it; it
  isn't a bug.
- `next lint` was removed in Next.js 16, so `npm run lint` calls ESLint directly.
- `postinstall: "prisma generate"` is required because Vercel caches
  `node_modules` between builds and would otherwise skip generating the client.

## AI usage

Used throughout, and worth being specific about:

- **Generated the vocabulary** — all 230 Hebrew/English pairs, with nikud and a
  deliberate difficulty curve across the tiers. This is the offline step the
  brief describes; no LLM calls happen in the app.
- **Checked the framework docs.** Next.js 16 has real breaking changes against
  what a model is likely to remember, so conventions were verified against the
  docs shipped in `node_modules/next/dist/docs/` rather than assumed — that's
  where the "don't fetch your own route handlers from a Server Component" rule
  and the async-params changes came from.
- **Reviewed the schema options** before settling on nullable `typeId`.

Where I overrode it: the first version of the hooks set state inside effects,
which ESLint's `react-hooks/set-state-in-effect` correctly flagged. Both were
rewritten to derive state instead — and in `useCards` that fix also removed a
latent stale-response bug.
