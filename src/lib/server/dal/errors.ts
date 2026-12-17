export type DataAccessErrorCode = "forbidden" | "not_found" | "invalid" | "database";

/**
 * Errors thrown by the data layer. Messages are safe to show to users; database details are
 * logged on the server, not passed on.
 */
export class DataAccessError extends Error {
  constructor(
    public readonly code: DataAccessErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DataAccessError";
  }
}

export function forbidden(message = "You don't have access to this."): DataAccessError {
  return new DataAccessError("forbidden", message);
}

export function notFound(message = "Not found."): DataAccessError {
  return new DataAccessError("not_found", message);
}

export function databaseError(context: string, cause: { message: string }): DataAccessError {
  console.error(`[dal] ${context}:`, cause.message);
  return new DataAccessError("database", "Something went wrong while talking to the database.");
}
