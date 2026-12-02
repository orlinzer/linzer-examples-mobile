import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { AISLE_CATEGORIES, AISLE_META, type AisleCategory, type GroceryItem } from "@/domain/types";
import { parseQuantityInput } from "@/domain/validation";

const QUICK_UNITS = ["pcs", "g", "kg", "L", "pack", "bag", "bottle"] as const;

interface ItemFormValues {
  name: string;
  quantity: number;
  unit: string;
  aisle: AisleCategory;
  notes: string;
}

interface ItemFormProps {
  initial?: GroceryItem;
  submitLabel: string;
  onSubmit: (values: ItemFormValues) => { ok: true } | { ok: false; error: string };
  onCancel?: () => void;
}

export function ItemForm({ initial, submitLabel, onSubmit, onCancel }: ItemFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [quantityInput, setQuantityInput] = useState(initial ? String(initial.quantity) : "1");
  const [unit, setUnit] = useState(initial?.unit ?? "pcs");
  const [aisle, setAisle] = useState<AisleCategory>(initial?.aisle ?? "produce");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    setError(null);
    const quantity = parseQuantityInput(quantityInput);
    if (quantity === null) {
      setError("Enter a valid positive quantity (up to 999).");
      return;
    }

    const result = onSubmit({
      name,
      quantity,
      unit,
      aisle,
      notes,
    });

    if (!result.ok) {
      setError(result.error);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.field}>
          <Text style={styles.label}>Item Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Organic Strawberries"
            placeholderTextColor="#64748b"
            maxLength={80}
            style={styles.input}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.field, styles.half]}>
            <Text style={styles.label}>Quantity</Text>
            <TextInput
              value={quantityInput}
              onChangeText={setQuantityInput}
              keyboardType="decimal-pad"
              placeholder="1"
              placeholderTextColor="#64748b"
              style={styles.input}
            />
          </View>
          <View style={[styles.field, styles.half]}>
            <Text style={styles.label}>Unit</Text>
            <TextInput
              value={unit}
              onChangeText={setUnit}
              placeholder="pcs"
              placeholderTextColor="#64748b"
              maxLength={20}
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.chipWrap}>
          {QUICK_UNITS.map((quickUnit) => {
            const selected = unit.trim().toLowerCase() === quickUnit.toLowerCase();
            return (
              <Pressable
                key={quickUnit}
                onPress={() => setUnit(quickUnit)}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {quickUnit}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Store Aisle</Text>
          <View style={styles.chipWrap}>
            {AISLE_CATEGORIES.map((category) => {
              const meta = AISLE_META[category];
              const selected = aisle === category;
              return (
                <Pressable
                  key={category}
                  onPress={() => setAisle(category)}
                  style={[
                    styles.chip,
                    selected && {
                      backgroundColor: "rgba(56, 189, 248, 0.16)",
                      borderColor: meta.badgeColor,
                    },
                  ]}
                >
                  <View style={[styles.dot, { backgroundColor: meta.badgeColor }]} />
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {meta.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Brand preference, ripeness, store section..."
            placeholderTextColor="#64748b"
            multiline
            numberOfLines={3}
            maxLength={240}
            style={[styles.input, styles.textArea]}
          />
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.actions}>
          {onCancel && (
            <Pressable onPress={onCancel} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </Pressable>
          )}
          <Pressable onPress={handleSave} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>{submitLabel}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  field: {
    gap: 6,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  half: {
    flex: 1,
  },
  label: {
    color: "#cbd5e1",
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#0f172a",
    borderColor: "#334155",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: "#f8fafc",
    fontSize: 15,
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: "top",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#334155",
    backgroundColor: "#0f172a",
  },
  chipSelected: {
    borderColor: "#38bdf8",
    backgroundColor: "rgba(56, 189, 248, 0.16)",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    color: "#cbd5e1",
    fontSize: 13,
    fontWeight: "500",
  },
  chipTextSelected: {
    color: "#f8fafc",
    fontWeight: "600",
  },
  errorBox: {
    backgroundColor: "rgba(244, 63, 94, 0.12)",
    borderColor: "rgba(244, 63, 94, 0.4)",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  errorText: {
    color: "#fda4af",
    fontSize: 13,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: "#38bdf8",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: "#020617",
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryButton: {
    borderColor: "#334155",
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  secondaryButtonText: {
    color: "#e2e8f0",
    fontSize: 14,
    fontWeight: "600",
  },
});
