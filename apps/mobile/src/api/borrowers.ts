import { type BorrowerSummary, ListBorrowersResponse } from "@lent/shared";
import { request } from "./http";

export async function listBorrowers(): Promise<BorrowerSummary[]> {
  const { borrowers } = await request("/borrowers", ListBorrowersResponse);
  return borrowers;
}
