import { useState } from "react";

import { createLoan } from "../api/loans";
import { createEmptyLoanForm, type LoanFormValues, parseLoanForm } from "./form";

export interface LoanForm {
  values: LoanFormValues;
  errors: string[];
  hasSaveFailed: boolean;
  isSaving: boolean;
  setField: (field: keyof LoanFormValues, value: string) => void;
  submit: () => Promise<void>;
}

export function useLoanForm(onSaved: () => void): LoanForm {
  const [values, setValues] = useState<LoanFormValues>(() => createEmptyLoanForm(new Date()));
  const [errors, setErrors] = useState<string[]>([]);
  const [hasSaveFailed, setHasSaveFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const setField = (field: keyof LoanFormValues, value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const submit = async () => {
    const parsed = parseLoanForm(values);
    setHasSaveFailed(false);
    if (!parsed.isValid) {
      setErrors(parsed.errors);
      return;
    }
    setErrors([]);
    setIsSaving(true);
    try {
      await createLoan(parsed.input);
      onSaved();
    } catch {
      setHasSaveFailed(true);
    } finally {
      setIsSaving(false);
    }
  };

  return { values, errors, hasSaveFailed, isSaving, setField, submit };
}
