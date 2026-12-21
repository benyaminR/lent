import { ApiError } from "@lent/shared";
import { describe, expect, it } from "vitest";
import { alreadyReturnedError, notFoundError, validationError } from "./errors";

describe("validationError", () => {
  it("builds a validation ApiError with dot-joined issue paths", () => {
    const body = validationError(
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

describe("notFoundError and alreadyReturnedError", () => {
  it("build ApiError bodies with their error codes", () => {
    expect(ApiError.parse(notFoundError("Loan not found"))).toEqual({ error: "not_found", message: "Loan not found" });
    expect(ApiError.parse(alreadyReturnedError()).error).toBe("already_returned");
  });
});
