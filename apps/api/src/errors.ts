import type { ApiError } from "@lent/shared";

interface SchemaIssue {
  readonly path: readonly PropertyKey[];
  readonly message: string;
}

export function buildValidationError(issues: readonly SchemaIssue[], message = "Invalid request"): ApiError {
  return {
    error: "validation",
    message,
    issues: issues.map((issue) => ({ path: issue.path.map(String).join("."), message: issue.message })),
  };
}

export function buildNotFoundError(message = "Not found"): ApiError {
  return { error: "not_found", message };
}

export function buildAlreadyReturnedError(message = "Loan already returned"): ApiError {
  return { error: "already_returned", message };
}
