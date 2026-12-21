import type { Loan } from "@lent/shared";
import { useCallback, useEffect, useState } from "react";

import { ApiRequestError } from "../api/http";
import { getLoan, returnLoan } from "../api/loan-detail";

export type LoanDetailState =
  | { kind: "loading" }
  | { kind: "not_found" }
  | { kind: "error" }
  | { kind: "loaded"; loan: Loan; isReturning: boolean; hasReturnFailed: boolean };

function classifyLoadFailure(error: unknown): LoanDetailState {
  return error instanceof ApiRequestError && error.status === 404 ? { kind: "not_found" } : { kind: "error" };
}

export function useLoanDetail(id: string): { state: LoanDetailState; markReturned: () => void } {
  // Keyed by id so a stale result for another id reads as loading, without resetting state in the effect.
  const [current, setCurrent] = useState<{ id: string; state: LoanDetailState }>({ id, state: { kind: "loading" } });
  const state: LoanDetailState = current.id === id ? current.state : { kind: "loading" };
  const setState = useCallback((next: LoanDetailState) => setCurrent({ id, state: next }), [id]);

  useEffect(() => {
    let isActive = true;
    getLoan(id).then(
      (loan) => isActive && setState({ kind: "loaded", loan, isReturning: false, hasReturnFailed: false }),
      (error: unknown) => isActive && setState(classifyLoadFailure(error)),
    );
    return () => {
      isActive = false;
    };
  }, [id, setState]);

  const markReturned = useCallback(() => {
    const loaded = current.id === id ? current.state : undefined;
    if (loaded?.kind !== "loaded" || loaded.isReturning) return;
    const { loan } = loaded;
    setState({ kind: "loaded", loan, isReturning: true, hasReturnFailed: false });
    returnLoan(id).then(
      (updated) => setState({ kind: "loaded", loan: updated, isReturning: false, hasReturnFailed: false }),
      () => setState({ kind: "loaded", loan, isReturning: false, hasReturnFailed: true }),
    );
  }, [id, current, setState]);

  return { state, markReturned };
}
