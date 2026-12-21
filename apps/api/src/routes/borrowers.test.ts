import { ListBorrowersResponse, Loan } from "@lent/shared";
import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "../app";
import { createMemoryStore } from "../store";

const NOW = new Date("2026-12-01T10:00:00.000Z");

let app: ReturnType<typeof buildApp> | undefined;

afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe("GET /borrowers", () => {
  it("returns { borrowers: [] } when there are no loans", async () => {
    app = buildApp({ store: createMemoryStore(), now: () => NOW });

    const response = await app.inject({ method: "GET", url: "/borrowers" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ borrowers: [] });
  });

  it("returns outstanding and total counts per borrower, most outstanding first", async () => {
    const store = createMemoryStore();
    const current = buildApp({ store, now: () => NOW });
    app = current;
    const create = async (item: string, borrower: string) => {
      const response = await current.inject({
        method: "POST",
        url: "/loans",
        payload: { item, borrower, lentOn: "2026-11-20" },
      });
      return Loan.parse(response.json());
    };
    const ladder = await create("Ladder", "Alex");
    await create("Drill", "Sam");
    const book = await create("Book", "Sam");
    await create("Charger", "Sam");
    store.markReturned(ladder.id, "2026-11-25");
    store.markReturned(book.id, "2026-11-26");

    const response = await current.inject({ method: "GET", url: "/borrowers" });

    expect(response.statusCode).toBe(200);
    expect(ListBorrowersResponse.parse(response.json()).borrowers).toEqual([
      { name: "Sam", outstanding: 2, total: 3 },
      { name: "Alex", outstanding: 0, total: 1 },
    ]);
  });
});
