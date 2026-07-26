import { AppError } from "./api-error";

/**
 * Every endpoint returns one of exactly two envelopes:
 *   success -> { "data": ... }
 *   failure -> { "error": { "code": ..., "message": ... } }
 *
 * A single shape means the client has one parsing path instead of one per route.
 */

export function ok<T>(data: T): Response {
  return Response.json({ data }, { status: 200 });
}

export function fail(error: unknown): Response {
  if (error instanceof AppError) {
    return Response.json(
      { error: { code: error.code, message: error.message } },
      { status: error.status }
    );
  }

  // Unexpected: log the real cause for us, return something safe to the client.
  // Stack traces and raw Postgres errors must never reach the browser.
  console.error("[api] Unhandled error:", error);
  return Response.json(
    { error: { code: "INTERNAL_ERROR", message: "Something went wrong." } },
    { status: 500 }
  );
}
