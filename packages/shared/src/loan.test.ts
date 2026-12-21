import { describe, expect, it } from "vitest";
import { CreateLoanInput, IsoDate, Loan, LoanStatus } from "./index";

function issuePaths(value: unknown): string[] {
  const result = CreateLoanInput.safeParse(value);
  if (result.success) return [];
  return result.error.issues.map((issue) => issue.path.join("."));
}

describe("IsoDate", () => {
  it("accepts a real calendar day", () => {
    expect(IsoDate.parse("2026-02-28")).toBe("2026-02-28");
    expect(IsoDate.parse("2024-02-29")).toBe("2024-02-29");
  });

  it("rejects impossible dates, unpadded dates and non-strings", () => {
    expect(IsoDate.safeParse("2026-02-30").success).toBe(false);
    expect(IsoDate.safeParse("2026-1-5").success).toBe(false);
    expect(IsoDate.safeParse(20260105).success).toBe(false);
  });
});

describe("CreateLoanInput", () => {
  it("accepts a valid input and trims strings", () => {
    expect(
      CreateLoanInput.parse({
        item: "  Drill ",
        borrower: " Sam  ",
        lentOn: "2026-12-01",
        dueOn: "2026-12-10",
        note: "  with bits ",
      }),
    ).toEqual({
      item: "Drill",
      borrower: "Sam",
      lentOn: "2026-12-01",
      dueOn: "2026-12-10",
      note: "with bits",
    });
  });

  it("accepts a missing or null dueOn and note", () => {
    expect(CreateLoanInput.safeParse({ item: "Drill", borrower: "Sam", lentOn: "2026-12-01" }).success).toBe(true);
    expect(
      CreateLoanInput.safeParse({ item: "Drill", borrower: "Sam", lentOn: "2026-12-01", dueOn: null, note: null })
        .success,
    ).toBe(true);
  });

  it("rejects an empty or whitespace-only item", () => {
    expect(issuePaths({ item: "", borrower: "Sam", lentOn: "2026-12-01" })).toEqual(["item"]);
    expect(issuePaths({ item: "   ", borrower: "Sam", lentOn: "2026-12-01" })).toEqual(["item"]);
  });

  it("rejects an empty borrower", () => {
    expect(issuePaths({ item: "Drill", borrower: "", lentOn: "2026-12-01" })).toEqual(["borrower"]);
  });

  it("rejects an item of 101 characters and accepts 100", () => {
    expect(issuePaths({ item: "a".repeat(101), borrower: "Sam", lentOn: "2026-12-01" })).toEqual(["item"]);
    expect(issuePaths({ item: "a".repeat(100), borrower: "Sam", lentOn: "2026-12-01" })).toEqual([]);
  });

  it("rejects a borrower of 61 characters and a note of 501", () => {
    expect(issuePaths({ item: "Drill", borrower: "b".repeat(61), lentOn: "2026-12-01" })).toEqual(["borrower"]);
    expect(issuePaths({ item: "Drill", borrower: "Sam", lentOn: "2026-12-01", note: "n".repeat(501) })).toEqual([
      "note",
    ]);
  });

  it("rejects lentOn of 2026-02-30", () => {
    expect(issuePaths({ item: "Drill", borrower: "Sam", lentOn: "2026-02-30" })).toEqual(["lentOn"]);
  });

  it("rejects dueOn earlier than lentOn and accepts the same day", () => {
    expect(issuePaths({ item: "Drill", borrower: "Sam", lentOn: "2026-12-01", dueOn: "2026-11-30" })).toEqual([
      "dueOn",
    ]);
    expect(issuePaths({ item: "Drill", borrower: "Sam", lentOn: "2026-12-01", dueOn: "2026-12-01" })).toEqual([]);
  });
});

describe("Loan", () => {
  it("parses a full loan with null optionals", () => {
    const loan = {
      id: "3f1c2a4e-8b7d-4c5e-9f6a-1b2c3d4e5f60",
      item: "Drill",
      borrower: "Sam",
      lentOn: "2026-12-01",
      dueOn: null,
      note: null,
      returnedOn: null,
      createdAt: "2026-12-01T10:00:00.000Z",
    };
    expect(Loan.parse(loan)).toEqual(loan);
  });

  it("rejects a non-uuid id", () => {
    expect(
      Loan.safeParse({
        id: "nope",
        item: "Drill",
        borrower: "Sam",
        lentOn: "2026-12-01",
        dueOn: null,
        note: null,
        returnedOn: null,
        createdAt: "2026-12-01T10:00:00.000Z",
      }).success,
    ).toBe(false);
  });
});

describe("LoanStatus", () => {
  it("accepts the three statuses and rejects others", () => {
    expect(["outstanding", "returned", "all"].map((s) => LoanStatus.safeParse(s).success)).toEqual([true, true, true]);
    expect(LoanStatus.safeParse("bogus").success).toBe(false);
  });
});
