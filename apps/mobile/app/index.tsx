import type { LoanStatus } from "@lent/shared";
import { Link } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { LoanRow } from "../src/components/LoanRow";
import { type LoansState, useLoans } from "../src/loans/useLoans";

const FILTERS: { label: string; status: LoanStatus }[] = [
  { label: "Out", status: "outstanding" },
  { label: "Returned", status: "returned" },
  { label: "All", status: "all" },
];

export default function HomeScreen() {
  const [status, setStatus] = useState<LoanStatus>("outstanding");
  const { state, reload } = useLoans(status);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lent</Text>
      <View style={styles.filters}>
        {FILTERS.map((filter) => (
          <Pressable
            key={filter.status}
            accessibilityRole="button"
            accessibilityState={{ selected: filter.status === status }}
            onPress={() => setStatus(filter.status)}
            style={[styles.filter, filter.status === status && styles.filterSelected]}
          >
            <Text>{filter.label}</Text>
          </Pressable>
        ))}
      </View>
      <LoansBody state={state} onRetry={reload} />
      <View style={styles.actions}>
        <Link href="/loans/new" asChild>
          <Pressable accessibilityRole="button" style={styles.add}>
            <Text style={styles.addText}>Add loan</Text>
          </Pressable>
        </Link>
        <Link href="/borrowers" asChild>
          <Pressable accessibilityRole="button" style={styles.add}>
            <Text style={styles.addText}>Borrowers</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

function LoansBody({ state, onRetry }: { state: LoansState; onRetry: () => void }) {
  if (state.kind === "loading") return <Text>Loading…</Text>;
  if (state.kind === "error") {
    return (
      <View>
        <Text>Could not load loans</Text>
        <Pressable accessibilityRole="button" onPress={onRetry}>
          <Text>Retry</Text>
        </Pressable>
      </View>
    );
  }
  if (state.loans.length === 0) return <Text>Nothing lent out</Text>;
  return (
    <FlatList data={state.loans} keyExtractor={(loan) => loan.id} renderItem={({ item }) => <LoanRow loan={item} />} />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 32, fontWeight: "bold", marginBottom: 12 },
  filters: { flexDirection: "row", gap: 8, marginBottom: 12 },
  filter: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1 },
  filterSelected: { backgroundColor: "#ddd" },
  actions: { flexDirection: "row", gap: 8, marginTop: 16 },
  add: { flex: 1, padding: 12, alignItems: "center", backgroundColor: "#222", borderRadius: 8 },
  addText: { color: "#fff", fontWeight: "600" },
});
