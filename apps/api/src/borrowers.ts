import type { BorrowerSummary, Loan } from "@lent/shared";

function compareBorrowers(a: BorrowerSummary, b: BorrowerSummary): number {
  return b.outstanding - a.outstanding || a.name.localeCompare(b.name);
}

export function summarizeBorrowers(loans: Loan[]): BorrowerSummary[] {
  const byName = new Map<string, BorrowerSummary>();
  for (const loan of loans) {
    const summary = byName.get(loan.borrower) ?? { name: loan.borrower, outstanding: 0, total: 0 };
    summary.total += 1;
    if (loan.returnedOn === null) summary.outstanding += 1;
    byName.set(loan.borrower, summary);
  }
  return [...byName.values()].sort(compareBorrowers);
}
