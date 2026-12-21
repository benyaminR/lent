import type { BorrowerSummary } from "@lent/shared";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { listBorrowers } from "../api/borrowers";

export type BorrowersState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "loaded"; borrowers: BorrowerSummary[] };

export function useBorrowers(): { state: BorrowersState; reload: () => void } {
  const [state, setState] = useState<BorrowersState>({ kind: "loading" });
  const latestRequestId = useRef(0);

  const reload = useCallback(() => {
    const request = ++latestRequestId.current;
    const isLatest = () => request === latestRequestId.current;
    setState({ kind: "loading" });
    listBorrowers().then(
      (borrowers) => isLatest() && setState({ kind: "loaded", borrowers }),
      () => isLatest() && setState({ kind: "error" }),
    );
  }, []);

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
