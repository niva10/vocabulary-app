import Image from "next/image";
import { StudySession } from "@/components/flashcards/StudySession";
import { getTaxonomy } from "@/lib/services/taxonomy.service";

/**
 * A Server Component. It calls the taxonomy service *directly* rather than
 * fetching `/api/taxonomy`: a server fetching its own HTTP endpoint is a
 * round-trip to itself, and Next's docs call it out as an anti-pattern.
 *
 * So the dropdowns arrive already rendered in the HTML — no spinner, no flash
 * of empty selects — while the cards, which depend on what the user clicks,
 * come from the API. Both paths reuse the same service layer.
 */
export default async function HomePage() {
  const taxonomy = await getTaxonomy();

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-10 sm:py-16">
      <header className="mb-10">
        {/* The official wordmark. Explicit width/height come from the SVG's own
            viewBox so the browser reserves the right space and nothing shifts
            as it loads; the classes then scale it responsively. */}
        <Image
          src="/cc-logo.svg"
          alt="Citizen Café Tel Aviv"
          width={210}
          height={30}
          priority
          className="h-6 w-auto sm:h-7"
        />
        <h1 className="mt-7 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Hebrew Flashcards
        </h1>
        <p className="mt-3 text-ink-soft">
          Pick a tier, a level and — where a level has several — a content pack.
          Then flip through the cards.
        </p>
      </header>

      <StudySession taxonomy={taxonomy} />
    </main>
  );
}
