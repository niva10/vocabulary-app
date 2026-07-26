import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/http/api-response";
import { getDeck } from "@/lib/services/card.service";

/**
 * GET /api/cards?level=<slug>&type=<slug>
 *
 * The deck of Hebrew/English cards for one leaf node. `type` is required for
 * levels that are split into content packs and rejected for those that aren't.
 *
 * 200 the deck (possibly an empty list)
 * 400 missing 'level', or a 'type' that doesn't fit the level
 * 404 unknown level or content pack
 * 500 unexpected failure
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const deck = await getDeck(searchParams.get("level"), searchParams.get("type"));
    return ok(deck);
  } catch (error) {
    return fail(error);
  }
}
