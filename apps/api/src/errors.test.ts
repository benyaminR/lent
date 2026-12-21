import { ApiError } from "@lent/shared";
import { describe, expect, it } from "vitest";
import { buildAlreadyReturnedError, buildNotFoundError, buildValidationError } from "./errors";

describe("buildValidationError", () => {
  it("builds a validation ApiError with dot-joined issue paths", () => {
    const body = buildValidationError(
      [
        { path: ["item"], message: "Item is required" },
        { path: ["tags", 0, "name"], message: "Too long" },
      ],
      "Invalid loan",
    );
    expect(ApiError.parse(body)).toEqual({
      error: "validation",
      message: "Invalid loan",
      issues: [
        { path: "item", message: "Item is required" },
        { path: "tags.0.name", message: "Too long" },
      ],
    });
  });
});

describe("buildNotFoundError and buildAlreadyReturnedError", () => {
  it("build ApiError bodies with their error codes", () => {
    expect(ApiError.parse(buildNotFoundError("Loan not found"))).toEqual({ error: "not_found", message: "Loan not found" });
    expect(ApiError.parse(buildAlreadyReturnedError()).error).toBe("already_returned");
  });
});
