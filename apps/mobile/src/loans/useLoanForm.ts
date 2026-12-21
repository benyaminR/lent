import { useState } from "react";

import { createLoan } from "../api/loans";
import { emptyLoanForm, type LoanFormValues, parseLoanForm } from "./form";

export interface LoanForm {
  values: LoanFormValues;
  errors: string[];
  saveFailed: boolean;
  saving: boolean;
  setField: (field: keyof LoanFormValues, value: string) => void;
  submit: () => Promise<void>;
}

export function useLoanForm(onSaved: () => void): LoanForm {
  const [values, setValues] = useState<LoanFormValues>(() => emptyLoanForm(new Date()));
  const [errors, setErrors] = useState<string[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const setField = (field: keyof LoanFormValues, value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const submit = async () => {
    const parsed = parseLoanForm(values);
    setSaveFailed(false);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors([]);
    setSaving(true);
    try {
      await createLoan(parsed.input);
      onSaved();
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return { values, errors, saveFailed, saving, setField, submit };
}
