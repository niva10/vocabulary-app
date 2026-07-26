import type { ApiFailure, ApiSuccess, DeckDto } from "@/types/taxonomy";

/**
 * Browser-side access to our own API.
 *
 * The single place that knows about the `{ data }` / `{ error }` envelope, so
 * components never touch `fetch` or unwrap responses themselves.
 */

/** An API call that came back with a non-2xx status and a structured error. */
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (body as ApiFailure | null)?.error?.message ?? "Request failed.";
    throw new ApiRequestError(response.status, message);
  }

  return (body as ApiSuccess<T>).data;
}

/** Fetches the deck for one leaf node. `typeSlug` is null for untyped levels. */
export function fetchDeck(
  levelSlug: string,
  typeSlug: string | null,
  signal?: AbortSignal
): Promise<DeckDto> {
  const params = new URLSearchParams({ level: levelSlug });
  if (typeSlug) params.set("type", typeSlug);

  return getJson<DeckDto>(`/api/cards?${params}`, signal);
}
