import { ApiError, ListLoansResponse, Loan } from "@lent/shared";
import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "../app";
import { createMemoryStore, type LoanStore } from "../store";

const NOW = new Date("2026-12-01T10:00:00.000Z");

let app: ReturnType<typeof buildApp> | undefined;

function setup(store: LoanStore = createMemoryStore()) {
  app = buildApp({ store, now: () => NOW });
  return { app, store };
}

afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe("POST /loans", () => {
  it("creates a loan and returns 201 with a Loan body", async () => {
    const { app } = setup();
    const response = await app.inject({
      method: "POST",
      url: "/loans",
      payload: { item: " Drill ", borrower: "Sam", lentOn: "2026-12-01", dueOn: "2026-12-10" },
    });
    expect(response.statusCode).toBe(201);
    const loan = Loan.parse(response.json());
    expect(loan).toMatchObject({
      item: "Drill",
      borrower: "Sam",
      lentOn: "2026-12-01",
      dueOn: "2026-12-10",
      note: null,
      returnedOn: null,
      createdAt: "2026-12-01T10:00:00.000Z",
    });
  });

  it("returns 400 validation with an issue at path item for an empty item", async () => {
    const { app } = setup();
    const response = await app.inject({
      method: "POST",
      url: "/loans",
      payload: { item: "", borrower: "Sam", lentOn: "2026-12-01" },
    });
    expect(response.statusCode).toBe(400);
    const body = ApiError.parse(response.json());
    expect(body.error).toBe("validation");
    expect(body.issues?.map((issue) => issue.path)).toContain("item");
  });

  it("returns 400 validation when there is no body", async () => {
    const { app } = setup();
    const response = await app.inject({ method: "POST", url: "/loans" });
    expect(response.statusCode).toBe(400);
    expect(ApiError.parse(response.json()).error).toBe("validation");
  });
});

describe("GET /loans", () => {
  it("returns every loan sorted by lentOn desc, then createdAt desc", async () => {
    const store = createMemoryStore();
    const { app } = setup(store);
    const older = store.create({ item: "Book", borrower: "Ana", lentOn: "2026-11-20" }, new Date("2026-12-01T09:00:00.000Z"));
    const newer = store.create({ item: "Drill", borrower: "Sam", lentOn: "2026-11-25" }, new Date("2026-12-01T08:00:00.000Z"));

    const response = await app.inject({ method: "GET", url: "/loans" });

    expect(response.statusCode).toBe(200);
    const { loans } = ListLoansResponse.parse(response.json());
    expect(loans.map((loan) => loan.item)).toEqual(["Drill", "Book"]);
    expect(loans.map((loan) => loan.id)).toEqual([newer.id, older.id]);
  });

  it("returns two loans created via POST, newest first", async () => {
    const { app } = setup();
    await app.inject({ method: "POST", url: "/loans", payload: { item: "Book", borrower: "Ana", lentOn: "2026-11-20" } });
    await app.inject({ method: "POST", url: "/loans", payload: { item: "Drill", borrower: "Sam", lentOn: "2026-11-25" } });

    const response = await app.inject({ method: "GET", url: "/loans" });

    const { loans } = ListLoansResponse.parse(response.json());
    expect(loans.map((loan) => loan.item)).toEqual(["Drill", "Book"]);
  });

  it("with status=outstanding excludes a returned loan", async () => {
    const store = createMemoryStore();
    const { app } = setup(store);
    const kept = store.create({ item: "Book", borrower: "Ana", lentOn: "2026-11-20" }, NOW);
    const returned = store.create({ item: "Drill", borrower: "Sam", lentOn: "2026-11-25" }, NOW);
    store.markReturned(returned.id, "2026-11-30");

    const response = await app.inject({ method: "GET", url: "/loans?status=outstanding" });

    expect(response.statusCode).toBe(200);
    expect(ListLoansResponse.parse(response.json()).loans.map((loan) => loan.id)).toEqual([kept.id]);
  });

  it("returns 400 validation for an unknown status", async () => {
    const { app } = setup();
    const response = await app.inject({ method: "GET", url: "/loans?status=bogus" });
    expect(response.statusCode).toBe(400);
    expect(ApiError.parse(response.json()).error).toBe("validation");
  });
});
