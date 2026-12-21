import { ApiError, ListLoansResponse, Loan } from "@lent/shared";
import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "../app";
import { createMemoryStore } from "../store";

const NOW = new Date("2026-12-21T10:00:00Z");
const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000";

let app: ReturnType<typeof buildApp> | undefined;

async function setup() {
  app = buildApp({ store: createMemoryStore(), now: () => NOW });
  const created = await app.inject({
    method: "POST",
    url: "/loans",
    payload: { item: "Drill", borrower: "Sam", lentOn: "2026-12-05" },
  });
  return { app, loan: Loan.parse(created.json()) };
}

afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe("GET /loans/:id", () => {
  it("returns the created loan", async () => {
    const { app, loan } = await setup();
    const response = await app.inject({ method: "GET", url: `/loans/${loan.id}` });
    expect(response.statusCode).toBe(200);
    expect(Loan.parse(response.json())).toEqual(loan);
  });

  it("returns 404 not_found for an unknown id", async () => {
    const { app } = await setup();
    const response = await app.inject({ method: "GET", url: `/loans/${UNKNOWN_ID}` });
    expect(response.statusCode).toBe(404);
    expect(ApiError.parse(response.json()).error).toBe("not_found");
  });
});

describe("POST /loans/:id/return", () => {
  it("defaults returnedOn to today's date from the clock when the body is {}", async () => {
    const { app, loan } = await setup();
    const response = await app.inject({ method: "POST", url: `/loans/${loan.id}/return`, payload: {} });
    expect(response.statusCode).toBe(200);
    expect(Loan.parse(response.json())).toEqual({ ...loan, returnedOn: "2026-12-21" });
  });

  it("uses the given returnedOn", async () => {
    const { app, loan } = await setup();
    const response = await app.inject({
      method: "POST",
      url: `/loans/${loan.id}/return`,
      payload: { returnedOn: "2026-12-10" },
    });
    expect(response.statusCode).toBe(200);
    expect(Loan.parse(response.json()).returnedOn).toBe("2026-12-10");
  });

  it("returns 409 already_returned on a second return", async () => {
    const { app, loan } = await setup();
    await app.inject({ method: "POST", url: `/loans/${loan.id}/return`, payload: {} });
    const response = await app.inject({ method: "POST", url: `/loans/${loan.id}/return`, payload: {} });
    expect(response.statusCode).toBe(409);
    expect(ApiError.parse(response.json()).error).toBe("already_returned");
  });

  it("returns 400 validation when returnedOn is before lentOn", async () => {
    const { app, loan } = await setup();
    const response = await app.inject({
      method: "POST",
      url: `/loans/${loan.id}/return`,
      payload: { returnedOn: "2026-12-04" },
    });
    expect(response.statusCode).toBe(400);
    const body = ApiError.parse(response.json());
    expect(body.error).toBe("validation");
    expect(body.issues?.map((issue) => issue.path)).toEqual(["returnedOn"]);
  });

  it("returns 400 validation for an invalid returnedOn", async () => {
    const { app, loan } = await setup();
    const response = await app.inject({
      method: "POST",
      url: `/loans/${loan.id}/return`,
      payload: { returnedOn: "2026-02-30" },
    });
    expect(response.statusCode).toBe(400);
    expect(ApiError.parse(response.json()).error).toBe("validation");
  });

  it("returns 404 not_found for an unknown id", async () => {
    const { app } = await setup();
    const response = await app.inject({ method: "POST", url: `/loans/${UNKNOWN_ID}/return`, payload: {} });
    expect(response.statusCode).toBe(404);
    expect(ApiError.parse(response.json()).error).toBe("not_found");
  });

  it("accepts a request with no body", async () => {
    const { app, loan } = await setup();
    const response = await app.inject({ method: "POST", url: `/loans/${loan.id}/return` });
    expect(response.statusCode).toBe(200);
    expect(Loan.parse(response.json()).returnedOn).toBe("2026-12-21");
  });

  it("lists the loan under status=returned afterwards", async () => {
    const { app, loan } = await setup();
    await app.inject({ method: "POST", url: `/loans/${loan.id}/return`, payload: {} });
    const response = await app.inject({ method: "GET", url: "/loans?status=returned" });
    const { loans } = ListLoansResponse.parse(response.json());
    expect(loans.map((l) => l.id)).toEqual([loan.id]);
  });
});
