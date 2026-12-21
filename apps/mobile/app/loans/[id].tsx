import type { Loan } from "@lent/shared";
import { useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { type LoanDetailState, useLoanDetail } from "../../src/loans/useLoanDetail";

export default function LoanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, markReturned } = useLoanDetail(String(id));

  return (
    <View style={styles.container}>
      <LoanDetailBody state={state} onMarkReturned={markReturned} />
    </View>
  );
}

function LoanDetailBody({ state, onMarkReturned }: { state: LoanDetailState; onMarkReturned: () => void }) {
  if (state.kind === "loading") return <Text>Loading…</Text>;
  if (state.kind === "not_found") return <Text>Loan not found</Text>;
  if (state.kind === "error") return <Text>Could not load loan</Text>;
  return (
    <View>
      <LoanFacts loan={state.loan} />
      {state.loan.returnedOn !== null ? (
        <Text style={styles.returned}>Returned on {state.loan.returnedOn}</Text>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: state.isReturning }}
          disabled={state.isReturning}
          onPress={onMarkReturned}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Mark returned</Text>
        </Pressable>
      )}
      {state.hasReturnFailed && <Text style={styles.error}>Could not mark returned</Text>}
    </View>
  );
}

function LoanFacts({ loan }: { loan: Loan }) {
  return (
    <View style={styles.facts}>
      <Text style={styles.item}>{loan.item}</Text>
      <Text>Borrower: {loan.borrower}</Text>
      <Text>Lent on {loan.lentOn}</Text>
      {loan.dueOn !== null && <Text>Due on {loan.dueOn}</Text>}
      {loan.note !== null && <Text>{loan.note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  facts: { gap: 4, marginBottom: 16 },
  item: { fontSize: 24, fontWeight: "bold" },
  returned: { color: "#2e7d32", fontWeight: "600" },
  button: { padding: 12, alignItems: "center", backgroundColor: "#222", borderRadius: 8 },
  buttonText: { color: "#fff", fontWeight: "600" },
  error: { color: "#c62828", marginTop: 8 },
});
