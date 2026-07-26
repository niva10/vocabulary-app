/**
 * Errors that carry an HTTP meaning.
 *
 * Services throw these; the route handler never has to decide on a status code.
 * Anything *not* an AppError is treated as an unexpected failure (500) and its
 * details are logged server-side rather than returned to the client.
 */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** The request itself was malformed — wrong or missing parameters. */
export class BadRequestError extends AppError {
  constructor(message: string) {
    super(400, "BAD_REQUEST", message);
  }
}

/** The request was well-formed, but the thing it asked for does not exist. */
export class NotFoundError extends AppError {
  constructor(message: string) {
    super(404, "NOT_FOUND", message);
  }
}
