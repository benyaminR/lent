import { z } from "zod";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isCalendarDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const IsoDate = z
  .string()
  .regex(ISO_DATE_PATTERN, "Use the format YYYY-MM-DD")
  .refine(isCalendarDate, "Not a real date");
export type IsoDate = z.infer<typeof IsoDate>;

export const CreateLoanInput = z
  .object({
    item: z.string().trim().min(1, "Item is required").max(100, "Item must be at most 100 characters"),
    borrower: z
      .string()
      .trim()
      .min(1, "Borrower is required")
      .max(60, "Borrower must be at most 60 characters"),
    lentOn: IsoDate,
    dueOn: IsoDate.nullish(),
    note: z.string().trim().max(500, "Note must be at most 500 characters").nullish(),
  })
  .refine((input) => input.dueOn == null || input.dueOn >= input.lentOn, {
    message: "Due on must not be before lent on",
    path: ["dueOn"],
  });
export type CreateLoanInput = z.infer<typeof CreateLoanInput>;

export const Loan = z.object({
  id: z.uuid(),
  item: z.string(),
  borrower: z.string(),
  lentOn: IsoDate,
  dueOn: IsoDate.nullable(),
  note: z.string().nullable(),
  returnedOn: IsoDate.nullable(),
  createdAt: z.iso.datetime(),
});
export type Loan = z.infer<typeof Loan>;

export const LoanStatus = z.enum(["outstanding", "returned", "all"]);
export type LoanStatus = z.infer<typeof LoanStatus>;

export const ListLoansResponse = z.object({ loans: z.array(Loan) });
export type ListLoansResponse = z.infer<typeof ListLoansResponse>;

export const ReturnLoanInput = z.object({ returnedOn: IsoDate.optional() });
export type ReturnLoanInput = z.infer<typeof ReturnLoanInput>;

export const BorrowerSummary = z.object({
  name: z.string(),
  outstanding: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});
export type BorrowerSummary = z.infer<typeof BorrowerSummary>;

export const ListBorrowersResponse = z.object({ borrowers: z.array(BorrowerSummary) });
export type ListBorrowersResponse = z.infer<typeof ListBorrowersResponse>;

export const ApiError = z.object({
  error: z.enum(["validation", "not_found", "already_returned"]),
  message: z.string(),
  issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
});
export type ApiError = z.infer<typeof ApiError>;
