import type { Loan, LoanStatus } from "@lent/shared";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { listLoans } from "../api/loans";

export type LoansState = { kind: "loading" } | { kind: "error" } | { kind: "loaded"; loans: Loan[] };

export function useLoans(status: LoanStatus): { state: LoansState; reload: () => void } {
  const [state, setState] = useState<LoansState>({ kind: "loading" });
  const latestRequestId = useRef(0);

  const reload = useCallback(() => {
    const request = ++latestRequestId.current;
    const isLatest = () => request === latestRequestId.current;
    setState({ kind: "loading" });
    listLoans(status).then(
      (loans) => isLatest() && setState({ kind: "loaded", loans }),
      () => isLatest() && setState({ kind: "error" }),
    );
  }, [status]);

  useFocusEffect(
    useCallback(() => {
      reload();
      return () => {
        latestRequestId.current += 1;
      };
    }, [reload]),
  );

  return { state, reload };
}
