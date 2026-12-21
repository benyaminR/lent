import { randomUUID } from "node:crypto";
import type { CreateLoanInput, Loan, LoanStatus } from "@lent/shared";

export interface LoanStore {
  create(input: CreateLoanInput, now: Date): Loan;
  list(status: LoanStatus): Loan[];
  get(id: string): Loan | undefined;
  markReturned(id: string, returnedOn: string): Loan | undefined;
}

function matchesStatus(loan: Loan, status: LoanStatus): boolean {
  if (status === "all") return true;
  return (loan.returnedOn === null) === (status === "outstanding");
}

function compareNewestFirst(a: Loan, b: Loan): number {
  if (a.lentOn !== b.lentOn) return a.lentOn < b.lentOn ? 1 : -1;
  if (a.createdAt === b.createdAt) return 0;
  return a.createdAt < b.createdAt ? 1 : -1;
}

export function createMemoryStore(): LoanStore {
  const loans = new Map<string, Loan>();

  return {
    create(input, now) {
      const loan: Loan = {
        id: randomUUID(),
        item: input.item,
        borrower: input.borrower,
        lentOn: input.lentOn,
        dueOn: input.dueOn ?? null,
        note: input.note ?? null,
        returnedOn: null,
        createdAt: now.toISOString(),
      };
      loans.set(loan.id, loan);
      return loan;
    },
    list(status) {
      return [...loans.values()].filter((loan) => matchesStatus(loan, status)).sort(compareNewestFirst);
    },
    get(id) {
      return loans.get(id);
    },
    markReturned(id, returnedOn) {
      const loan = loans.get(id);
      if (!loan) return undefined;
      const updated: Loan = { ...loan, returnedOn };
      loans.set(id, updated);
      return updated;
    },
  };
}
