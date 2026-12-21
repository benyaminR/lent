import type { ApiError } from "@lent/shared";

interface SchemaIssue {
  readonly path: readonly PropertyKey[];
  readonly message: string;
}

export function validationError(issues: readonly SchemaIssue[], message = "Invalid request"): ApiError {
  return {
    error: "validation",
    message,
    issues: issues.map((issue) => ({ path: issue.path.map(String).join("."), message: issue.message })),
  };
}

export function notFoundError(message = "Not found"): ApiError {
  return { error: "not_found", message };
}

export function alreadyReturnedError(message = "Loan already returned"): ApiError {
  return { error: "already_returned", message };
}
