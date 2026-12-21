import type { Loan } from "@lent/shared";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export function LoanRow({ loan }: { loan: Loan }) {
  return (
    <Link href={`/loans/${loan.id}`} asChild>
      <Pressable testID={`loan-row-${loan.id}`} style={styles.row}>
        <View style={styles.main}>
          <Text style={styles.item}>{loan.item}</Text>
          <Text>{loan.borrower}</Text>
        </View>
        <View style={styles.side}>
          <Text>{loan.lentOn}</Text>
          {loan.returnedOn !== null && <Text style={styles.returned}>Returned</Text>}
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  main: { flex: 1 },
  side: { alignItems: "flex-end" },
  item: { fontSize: 16, fontWeight: "600" },
  returned: { color: "#2e7d32" },
});
