import { describe, expect, it } from "vitest";
import { HealthResponse } from "./index";

describe("HealthResponse", () => {
  it("accepts { status: 'ok' } and rejects any other status", () => {
    expect(HealthResponse.parse({ status: "ok" })).toEqual({ status: "ok" });
    expect(HealthResponse.safeParse({ status: "down" }).success).toBe(false);
  });
});
