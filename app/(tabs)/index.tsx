import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  computeProgress,
  filterGroceryItems,
  formatQuantityLabel,
  groupItemsByAisle,
} from "@/domain/checklist";
import type { FilterStatus, GroceryItem, GrocerySection } from "@/domain/types";
import { useGroceries } from "@/state/GroceryContext";

const FILTER_OPTIONS: { id: FilterStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "remaining", label: "Remaining" },
  { id: "checked", label: "Checked" },
];

export default function ChecklistScreen() {
  const router = useRouter();
  const { items, loading, quickAddItem, toggleItem, clearChecked } = useGroceries();

  const [quickInput, setQuickInput] = useState("");
  const [quickError, setQuickError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");

  const progress = useMemo(() => computeProgress(items), [items]);
  const sections = useMemo<GrocerySection[]>(() => {
    const filtered = filterGroceryItems(items, { status: filterStatus, query: searchQuery });
    return groupItemsByAisle(filtered);
  }, [items, filterStatus, searchQuery]);

  function handleQuickAdd() {
    setQuickError(null);
    const result = quickAddItem(quickInput);
    if (!result.ok) {
      setQuickError(result.error);
      return;
    }
    setQuickInput("");
  }

  function renderItem({ item }: { item: GroceryItem }) {
    return (
      <View style={[styles.itemRow, item.checked && styles.itemRowChecked]}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.checked }}
          onPress={() => toggleItem(item.id)}
          style={styles.checkArea}
        >
          <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
            {item.checked && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <View style={styles.itemTextWrap}>
            <Text style={[styles.itemName, item.checked && styles.itemNameChecked]}>
              {item.name}
            </Text>
            {item.notes.length > 0 && (
              <Text numberOfLines={1} style={styles.itemNotes}>
                {item.notes}
              </Text>
            )}
          </View>
        </Pressable>

        <Pressable
          onPress={() => router.push(`/item/${item.id}`)}
          style={styles.metaButton}
          accessibilityLabel={`Edit ${item.name}`}
        >
          <Text style={styles.qtyBadge}>{formatQuantityLabel(item.quantity, item.unit)}</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </View>
    );
  }

  function renderSectionHeader({ section }: { section: GrocerySection }) {
    return (
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <View style={[styles.aisleDot, { backgroundColor: section.badgeColor }]} />
          <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>
        <Text style={styles.sectionCount}>
          {section.checkedCount}/{section.totalCount}
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#38bdf8" />
        <Text style={styles.loadingText}>Loading your checklist...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.progressCard}>
              <View style={styles.progressTop}>
                <View>
                  <Text style={styles.progressTitle}>
                    {progress.checked} of {progress.total} picked
                  </Text>
                  <Text style={styles.progressSub}>
                    {progress.remaining === 0 && progress.total > 0
                      ? "Shopping trip complete!"
                      : `${progress.remaining} remaining across aisles`}
                  </Text>
                </View>
                <Text style={styles.percentText}>{progress.percentComplete}%</Text>
              </View>

              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress.percentComplete}%` }]} />
              </View>

              <View style={styles.progressActions}>
                <Pressable onPress={() => router.push("/add")} style={styles.detailAddBtn}>
                  <Text style={styles.detailAddText}>+ Add with Details</Text>
                </Pressable>
                {progress.checked > 0 && (
                  <Pressable onPress={() => clearChecked()} style={styles.clearBtn}>
                    <Text style={styles.clearBtnText}>Clear Checked ({progress.checked})</Text>
                  </Pressable>
                )}
              </View>
            </View>

            <View style={styles.quickAddRow}>
              <TextInput
                value={quickInput}
                onChangeText={(value) => {
                  setQuickInput(value);
                  if (quickError) {
                    setQuickError(null);
                  }
                }}
                onSubmitEditing={handleQuickAdd}
                returnKeyType="done"
                placeholder="Quick add (auto-detects aisle)..."
                placeholderTextColor="#64748b"
                style={styles.quickInput}
              />
              <Pressable onPress={handleQuickAdd} style={styles.quickAddButton}>
                <Text style={styles.quickAddButtonText}>Add</Text>
              </Pressable>
            </View>
            {quickError && <Text style={styles.quickError}>{quickError}</Text>}

            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search items, notes, or aisles..."
              placeholderTextColor="#64748b"
              style={styles.searchInput}
            />

            <View style={styles.filterRow}>
              {FILTER_OPTIONS.map((option) => {
                const active = filterStatus === option.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setFilterStatus(option.id)}
                    style={[styles.filterPill, active && styles.filterPillActive]}
                  >
                    <Text style={[styles.filterText, active && styles.filterTextActive]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No grocery items to show</Text>
            <Text style={styles.emptySub}>
              Add an item above, switch filters, or load a starter bundle from the Templates tab.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#020617",
  },
  centered: {
    flex: 1,
    backgroundColor: "#020617",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    color: "#94a3b8",
    fontSize: 14,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  headerBlock: {
    gap: 12,
    marginBottom: 12,
  },
  progressCard: {
    backgroundColor: "#0f172a",
    borderColor: "#1e293b",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  progressTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTitle: {
    color: "#f8fafc",
    fontSize: 16,
    fontWeight: "700",
  },
  progressSub: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 2,
  },
  percentText: {
    color: "#38bdf8",
    fontSize: 22,
    fontWeight: "800",
  },
  progressTrack: {
    height: 8,
    backgroundColor: "#1e293b",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#22c55e",
    borderRadius: 999,
  },
  progressActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  detailAddBtn: {
    backgroundColor: "rgba(56, 189, 248, 0.14)",
    borderColor: "rgba(56, 189, 248, 0.35)",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  detailAddText: {
    color: "#7dd3fc",
    fontSize: 12,
    fontWeight: "600",
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  clearBtnText: {
    color: "#fda4af",
    fontSize: 12,
    fontWeight: "600",
  },
  quickAddRow: {
    flexDirection: "row",
    gap: 8,
  },
  quickInput: {
    flex: 1,
    backgroundColor: "#0f172a",
    borderColor: "#334155",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: "#f8fafc",
    fontSize: 14,
  },
  quickAddButton: {
    backgroundColor: "#38bdf8",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  quickAddButtonText: {
    color: "#020617",
    fontWeight: "700",
    fontSize: 14,
  },
  quickError: {
    color: "#fda4af",
    fontSize: 12,
  },
  searchInput: {
    backgroundColor: "#0f172a",
    borderColor: "#1e293b",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: "#f8fafc",
    fontSize: 14,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1e293b",
    backgroundColor: "#0f172a",
  },
  filterPillActive: {
    borderColor: "#38bdf8",
    backgroundColor: "rgba(56, 189, 248, 0.16)",
  },
  filterText: {
    color: "#94a3b8",
    fontSize: 13,
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#f8fafc",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  aisleDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  sectionTitle: {
    color: "#e2e8f0",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  sectionCount: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#0f172a",
    borderColor: "#1e293b",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
    gap: 10,
  },
  itemRowChecked: {
    opacity: 0.62,
  },
  checkArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#475569",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: "#22c55e",
    borderColor: "#22c55e",
  },
  checkmark: {
    color: "#020617",
    fontSize: 14,
    fontWeight: "800",
  },
  itemTextWrap: {
    flex: 1,
  },
  itemName: {
    color: "#f8fafc",
    fontSize: 15,
    fontWeight: "600",
  },
  itemNameChecked: {
    textDecorationLine: "line-through",
    color: "#94a3b8",
  },
  itemNotes: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 2,
  },
  metaButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    paddingLeft: 8,
  },
  qtyBadge: {
    color: "#cbd5e1",
    backgroundColor: "#1e293b",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 12,
    fontWeight: "600",
  },
  chevron: {
    color: "#64748b",
    fontSize: 20,
    lineHeight: 20,
  },
  emptyBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#334155",
    borderRadius: 14,
    padding: 28,
    alignItems: "center",
    marginTop: 12,
  },
  emptyTitle: {
    color: "#e2e8f0",
    fontSize: 15,
    fontWeight: "600",
  },
  emptySub: {
    color: "#64748b",
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
});
