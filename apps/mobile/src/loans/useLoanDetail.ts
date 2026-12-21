import type { Loan } from "@lent/shared";
import { useCallback, useEffect, useState } from "react";

import { ApiRequestError } from "../api/http";
import { getLoan, returnLoan } from "../api/loan-detail";

export type LoanDetailState =
  | { kind: "loading" }
  | { kind: "not_found" }
  | { kind: "error" }
  | { kind: "loaded"; loan: Loan; returning: boolean; returnFailed: boolean };

function loadFailure(error: unknown): LoanDetailState {
  return error instanceof ApiRequestError && error.status === 404 ? { kind: "not_found" } : { kind: "error" };
}

export function useLoanDetail(id: string): { state: LoanDetailState; markReturned: () => void } {
  // Keyed by id so a stale result for another id reads as loading, without resetting state in the effect.
  const [current, setCurrent] = useState<{ id: string; state: LoanDetailState }>({ id, state: { kind: "loading" } });
  const state: LoanDetailState = current.id === id ? current.state : { kind: "loading" };
  const setState = useCallback((next: LoanDetailState) => setCurrent({ id, state: next }), [id]);

  useEffect(() => {
    let active = true;
    getLoan(id).then(
      (loan) => active && setState({ kind: "loaded", loan, returning: false, returnFailed: false }),
      (error: unknown) => active && setState(loadFailure(error)),
    );
    return () => {
      active = false;
    };
  }, [id, setState]);

  const markReturned = useCallback(() => {
    const loaded = current.id === id ? current.state : undefined;
    if (loaded?.kind !== "loaded" || loaded.returning) return;
    const { loan } = loaded;
    setState({ kind: "loaded", loan, returning: true, returnFailed: false });
    returnLoan(id).then(
      (updated) => setState({ kind: "loaded", loan: updated, returning: false, returnFailed: false }),
      () => setState({ kind: "loaded", loan, returning: false, returnFailed: true }),
    );
  }, [id, current, setState]);

  return { state, markReturned };
}
