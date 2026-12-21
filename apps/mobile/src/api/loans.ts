import { type CreateLoanInput, ListLoansResponse, Loan, type LoanStatus } from "@lent/shared";
import { request } from "./http";

export function createLoan(input: CreateLoanInput): Promise<Loan> {
  return request("/loans", Loan, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function listLoans(status: LoanStatus): Promise<Loan[]> {
  const { loans } = await request(`/loans?status=${status}`, ListLoansResponse);
  return loans;
}
