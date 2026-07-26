import { fail, ok } from "@/lib/http/api-response";
import { getTaxonomy } from "@/lib/services/taxonomy.service";

/**
 * GET /api/taxonomy
 *
 * The full tier -> level -> type tree.
 * 200 on success, 500 if the database is unreachable.
 *
 * Route handlers are thin on purpose: read the request, call a service, return
 * a response. No queries, no rules, no status-code decisions.
 */
export async function GET() {
  try {
    return ok(await getTaxonomy());
  } catch (error) {
    return fail(error);
  }
}
