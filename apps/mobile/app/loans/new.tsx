import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import type { LoanFormValues } from "../../src/loans/form";
import { useLoanForm } from "../../src/loans/useLoanForm";

const FIELDS: { field: keyof LoanFormValues; label: string; placeholder?: string; multiline?: boolean }[] = [
  { field: "item", label: "Item" },
  { field: "borrower", label: "Borrower" },
  { field: "lentOn", label: "Lent on", placeholder: "YYYY-MM-DD" },
  { field: "dueOn", label: "Due on", placeholder: "YYYY-MM-DD (optional)" },
  { field: "note", label: "Note", placeholder: "Optional", multiline: true },
];

export default function NewLoanScreen() {
  const router = useRouter();
  const form = useLoanForm(() => router.back());

  return (
    <View style={styles.container}>
      {FIELDS.map(({ field, label, placeholder, multiline }) => (
        <View key={field} style={styles.field}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            accessibilityLabel={label}
            value={form.values[field]}
            onChangeText={(text) => form.setField(field, text)}
            placeholder={placeholder}
            multiline={multiline}
            autoCapitalize={field === "item" || field === "borrower" ? "sentences" : "none"}
            style={styles.input}
          />
        </View>
      ))}
      {form.errors.map((message, index) => (
        <Text key={index} style={styles.error}>
          {message}
        </Text>
      ))}
      {form.hasSaveFailed && <Text style={styles.error}>Could not save loan</Text>}
      <Pressable
        accessibilityRole="button"
        disabled={form.isSaving}
        onPress={() => void form.submit()}
        style={styles.save}
      >
        <Text style={styles.saveText}>Save</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  field: { marginBottom: 12 },
  label: { fontWeight: "600", marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: 6, padding: 8 },
  error: { color: "#c62828", marginBottom: 4 },
  save: { marginTop: 8, padding: 12, alignItems: "center", backgroundColor: "#222", borderRadius: 8 },
  saveText: { color: "#fff", fontWeight: "600" },
});
