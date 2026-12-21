import { describe, expect, it } from "vitest";
import { createMemoryStore } from "./store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function seed() {
  const store = createMemoryStore();
  const older = store.create({ item: "Book", borrower: "Ana", lentOn: "2026-11-01" }, new Date("2026-12-01T09:00:00.000Z"));
  const firstSameDay = store.create(
    { item: "Drill", borrower: "Sam", lentOn: "2026-12-01" },
    new Date("2026-12-01T10:00:00.000Z"),
  );
  const secondSameDay = store.create(
    { item: "Charger", borrower: "Lee", lentOn: "2026-12-01" },
    new Date("2026-12-01T11:00:00.000Z"),
  );
  return { store, older, firstSameDay, secondSameDay };
}

describe("createMemoryStore", () => {
  it("create returns a loan with a uuid id, returnedOn null and createdAt from now", () => {
    const store = createMemoryStore();
    const loan = store.create(
      { item: "Drill", borrower: "Sam", lentOn: "2026-12-01", dueOn: "2026-12-10", note: "with bits" },
      new Date("2026-12-01T10:00:00.000Z"),
    );
    expect(loan.id).toMatch(UUID);
    expect(loan).toEqual({
      id: loan.id,
      item: "Drill",
      borrower: "Sam",
      lentOn: "2026-12-01",
      dueOn: "2026-12-10",
      note: "with bits",
      returnedOn: null,
      createdAt: "2026-12-01T10:00:00.000Z",
    });
  });

  it("create stores missing optionals as null", () => {
    const store = createMemoryStore();
    const loan = store.create({ item: "Drill", borrower: "Sam", lentOn: "2026-12-01" }, new Date("2026-12-01T10:00:00.000Z"));
    expect(loan.dueOn).toBeNull();
    expect(loan.note).toBeNull();
  });

  it("list('all') sorts by lentOn desc, then createdAt desc", () => {
    const { store, older, firstSameDay, secondSameDay } = seed();
    expect(store.list("all").map((loan) => loan.id)).toEqual([secondSameDay.id, firstSameDay.id, older.id]);
  });

  it("list('outstanding') and list('returned') split on returnedOn, list('all') keeps both", () => {
    const { store, older, firstSameDay, secondSameDay } = seed();
    store.markReturned(firstSameDay.id, "2026-12-05");
    expect(store.list("outstanding").map((loan) => loan.id)).toEqual([secondSameDay.id, older.id]);
    expect(store.list("returned").map((loan) => loan.id)).toEqual([firstSameDay.id]);
    expect(store.list("all").map((loan) => loan.id)).toEqual([secondSameDay.id, firstSameDay.id, older.id]);
  });

  it("get returns the loan by id and undefined for an unknown id", () => {
    const { store, older } = seed();
    expect(store.get(older.id)).toEqual(older);
    expect(store.get("00000000-0000-4000-8000-000000000000")).toBeUndefined();
  });

  it("markReturned sets returnedOn and returns the updated loan", () => {
    const { store, older } = seed();
    const updated = store.markReturned(older.id, "2026-12-05");
    expect(updated).toEqual({ ...older, returnedOn: "2026-12-05" });
    expect(store.get(older.id)?.returnedOn).toBe("2026-12-05");
  });

  it("markReturned returns undefined for an unknown id", () => {
    const store = createMemoryStore();
    expect(store.markReturned("00000000-0000-4000-8000-000000000000", "2026-12-05")).toBeUndefined();
  });
});
