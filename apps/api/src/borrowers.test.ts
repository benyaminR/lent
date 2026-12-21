import type { Loan } from "@lent/shared";
import { describe, expect, it } from "vitest";
import { summarizeBorrowers } from "./borrowers";

let nextId = 0;

function loan(borrower: string, returnedOn: string | null = null): Loan {
  nextId += 1;
  return {
    id: `00000000-0000-4000-8000-${String(nextId).padStart(12, "0")}`,
    item: `Item ${nextId}`,
    borrower,
    lentOn: "2026-11-01",
    dueOn: null,
    note: null,
    returnedOn,
    createdAt: "2026-11-01T10:00:00.000Z",
  };
}

describe("summarizeBorrowers", () => {
  it("returns [] for no loans", () => {
    expect(summarizeBorrowers([])).toEqual([]);
  });

  it("counts outstanding and total per borrower, most outstanding first", () => {
    const loans = [
      loan("Alex", "2026-11-05"),
      loan("Sam"),
      loan("Sam", "2026-11-03"),
      loan("Sam"),
    ];

    expect(summarizeBorrowers(loans)).toEqual([
      { name: "Sam", outstanding: 2, total: 3 },
      { name: "Alex", outstanding: 0, total: 1 },
    ]);
  });

  it("sorts ties on outstanding by name ascending", () => {
    const loans = [loan("Zoe"), loan("Ana"), loan("Mia", "2026-11-02"), loan("Mia")];

    expect(summarizeBorrowers(loans)).toEqual([
      { name: "Ana", outstanding: 1, total: 1 },
      { name: "Mia", outstanding: 1, total: 2 },
      { name: "Zoe", outstanding: 1, total: 1 },
    ]);
  });

  it("treats borrower names case-sensitively", () => {
    const loans = [loan("sam"), loan("Sam"), loan("Sam")];

    expect(summarizeBorrowers(loans)).toEqual([
      { name: "Sam", outstanding: 2, total: 2 },
      { name: "sam", outstanding: 1, total: 1 },
    ]);
  });
});
