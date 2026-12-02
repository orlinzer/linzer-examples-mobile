import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ItemForm } from "@/components/ItemForm";
import { useGroceries } from "@/state/GroceryContext";

export default function ItemDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const itemId = Array.isArray(params.id) ? params.id[0] : params.id;

  const { getItemById, updateItem, toggleItem, deleteItem } = useGroceries();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const item = itemId ? getItemById(itemId) : undefined;

  if (!item) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundTitle}>Item not found</Text>
        <Text style={styles.notFoundSub}>This grocery item may have been deleted.</Text>
        <Pressable onPress={() => router.replace("/")} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Back to Checklist</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.statusBar}>
        <Pressable onPress={() => toggleItem(item.id)} style={styles.statusToggle}>
          <Text style={styles.statusText}>
            Status: {item.checked ? "Picked ✓ (tap to uncheck)" : "Remaining (tap to mark picked)"}
          </Text>
        </Pressable>
      </View>

      <ItemForm
        initial={item}
        submitLabel="Save Changes"
        onSubmit={(values) => {
          const result = updateItem(item.id, values);
          if (!result.ok) {
            return result;
          }
          router.back();
          return { ok: true };
        }}
      />

      <View style={styles.dangerZone}>
        {confirmDelete ? (
          <View style={styles.confirmRow}>
            <Pressable
              onPress={() => {
                deleteItem(item.id);
                router.back();
              }}
              style={styles.confirmDeleteBtn}
            >
              <Text style={styles.confirmDeleteText}>Confirm Delete</Text>
            </Pressable>
            <Pressable onPress={() => setConfirmDelete(false)} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={() => setConfirmDelete(true)} style={styles.deleteBtn}>
            <Text style={styles.deleteText}>Delete Item</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#020617",
  },
  statusBar: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  statusToggle: {
    backgroundColor: "#0f172a",
    borderColor: "#1e293b",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  statusText: {
    color: "#7dd3fc",
    fontSize: 13,
    fontWeight: "600",
  },
  dangerZone: {
    borderTopColor: "#1e293b",
    borderTopWidth: 1,
    padding: 20,
  },
  deleteBtn: {
    borderColor: "rgba(244, 63, 94, 0.4)",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  deleteText: {
    color: "#fda4af",
    fontSize: 14,
    fontWeight: "600",
  },
  confirmRow: {
    flexDirection: "row",
    gap: 12,
  },
  confirmDeleteBtn: {
    flex: 1,
    backgroundColor: "#e11d48",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  confirmDeleteText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  cancelBtn: {
    borderColor: "#334155",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelText: {
    color: "#e2e8f0",
    fontSize: 14,
    fontWeight: "600",
  },
  notFound: {
    flex: 1,
    backgroundColor: "#020617",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 10,
  },
  notFoundTitle: {
    color: "#f8fafc",
    fontSize: 20,
    fontWeight: "700",
  },
  notFoundSub: {
    color: "#94a3b8",
    fontSize: 14,
  },
  backBtn: {
    marginTop: 8,
    backgroundColor: "#38bdf8",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backBtnText: {
    color: "#020617",
    fontWeight: "700",
  },
});
