import type { BorrowerSummary } from "@lent/shared";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { type BorrowersState, useBorrowers } from "../src/borrowers/useBorrowers";

export default function BorrowersScreen() {
  const { state, reload } = useBorrowers();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Borrowers</Text>
      <BorrowersBody state={state} onRetry={reload} />
    </View>
  );
}

function BorrowersBody({ state, onRetry }: { state: BorrowersState; onRetry: () => void }) {
  if (state.kind === "loading") return <Text>Loading…</Text>;
  if (state.kind === "error") {
    return (
      <View>
        <Text>Could not load borrowers</Text>
        <Pressable accessibilityRole="button" onPress={onRetry}>
          <Text>Retry</Text>
        </Pressable>
      </View>
    );
  }
  if (state.borrowers.length === 0) return <Text>No borrowers yet</Text>;
  return (
    <FlatList
      data={state.borrowers}
      keyExtractor={(borrower) => borrower.name}
      renderItem={({ item }) => <BorrowerRow borrower={item} />}
    />
  );
}

function BorrowerRow({ borrower }: { borrower: BorrowerSummary }) {
  return (
    <View testID={`borrower-row-${borrower.name}`} style={styles.row}>
      <Text style={styles.name}>{borrower.name}</Text>
      <Text>{`${borrower.outstanding} out · ${borrower.total} total`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 32, fontWeight: "bold", marginBottom: 12 },
  row: { paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  name: { fontWeight: "600" },
});
