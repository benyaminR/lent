import { CreateLoanInput } from "@lent/shared";

export interface LoanFormValues {
  item: string;
  borrower: string;
  lentOn: string;
  dueOn: string;
  note: string;
}

export type LoanFormResult = { isValid: true; input: CreateLoanInput } | { isValid: false; errors: string[] };

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatLocalDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function createEmptyLoanForm(today: Date): LoanFormValues {
  return { item: "", borrower: "", lentOn: formatLocalDate(today), dueOn: "", note: "" };
}

function toOptional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

export function parseLoanForm(values: LoanFormValues): LoanFormResult {
  const dueOn = toOptional(values.dueOn);
  const note = toOptional(values.note);
  const result = CreateLoanInput.safeParse({
    item: values.item,
    borrower: values.borrower,
    lentOn: values.lentOn.trim(),
    ...(dueOn === undefined ? {} : { dueOn }),
    ...(note === undefined ? {} : { note }),
  });
  if (result.success) return { isValid: true, input: result.data };
  return { isValid: false, errors: result.error.issues.map((issue) => issue.message) };
}
