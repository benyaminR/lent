import { Loan, type ReturnLoanInput } from "@lent/shared";
import { request } from "./http";

export function getLoan(id: string): Promise<Loan> {
  return request(`/loans/${encodeURIComponent(id)}`, Loan);
}

export function returnLoan(id: string, input: ReturnLoanInput = {}): Promise<Loan> {
  return request(`/loans/${encodeURIComponent(id)}/return`, Loan, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}
