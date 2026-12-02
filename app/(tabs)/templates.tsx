import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { groupItemsByAisle } from "@/domain/checklist";
import { BUILTIN_TEMPLATES } from "@/domain/seed";
import type { GroceryTemplate } from "@/domain/types";
import { useGroceries } from "@/state/GroceryContext";

export default function TemplatesScreen() {
  const { items, applyTemplate, resetDemoData } = useGroceries();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  const aisleSummary = useMemo(() => groupItemsByAisle(items), [items]);

  function handleApply(template: GroceryTemplate) {
    const result = applyTemplate(template);
    const parts: string[] = [];
    if (result.addedCount > 0) {
      parts.push(`${result.addedCount} added`);
    }
    if (result.reactivatedCount > 0) {
      parts.push(`${result.reactivatedCount} unchecked`);
    }
    if (result.updatedQuantityCount > 0) {
      parts.push(`${result.updatedQuantityCount} quantities updated`);
    }
    setFeedback(`${template.name}: ${parts.join(", ") || "already up to date"}.`);
  }

  async function handleReset() {
    setResetting(true);
    try {
      await resetDemoData();
      setFeedback("Demo grocery list restored.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {feedback && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{feedback}</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.heading}>Reusable Meal &amp; Staple Templates</Text>
        <Text style={styles.sub}>
          Smart merge avoids duplicate rows: checked items are re-activated and existing unchecked
          items increment their quantity.
        </Text>

        {BUILTIN_TEMPLATES.map((template) => (
          <View key={template.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{template.name}</Text>
              <Text style={styles.cardCount}>{template.items.length} items</Text>
            </View>
            <Text style={styles.cardDesc}>{template.description}</Text>

            <View style={styles.pillWrap}>
              {template.items.map((item) => (
                <View key={`${template.id}-${item.name}`} style={styles.itemPill}>
                  <Text style={styles.itemPillText}>{item.name}</Text>
                </View>
              ))}
            </View>

            <Pressable onPress={() => handleApply(template)} style={styles.applyBtn}>
              <Text style={styles.applyBtnText}>Add Bundle to Checklist</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>Current Aisle Breakdown</Text>
        <View style={styles.statsCard}>
          {aisleSummary.length === 0 ? (
            <Text style={styles.sub}>Your checklist is currently empty.</Text>
          ) : (
            aisleSummary.map((section) => (
              <View key={section.aisle} style={styles.statRow}>
                <View style={styles.statLeft}>
                  <View style={[styles.dot, { backgroundColor: section.badgeColor }]} />
                  <Text style={styles.statLabel}>{section.title}</Text>
                </View>
                <Text style={styles.statValue}>
                  {section.checkedCount}/{section.totalCount} picked
                </Text>
              </View>
            ))
          )}
        </View>
      </View>

      <Pressable disabled={resetting} onPress={() => void handleReset()} style={styles.resetButton}>
        <Text style={styles.resetButtonText}>
          {resetting ? "Restoring..." : "Reset Demo Grocery List"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#020617",
  },
  content: {
    padding: 16,
    gap: 20,
    paddingBottom: 36,
  },
  banner: {
    backgroundColor: "rgba(34, 197, 94, 0.14)",
    borderColor: "rgba(34, 197, 94, 0.4)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  bannerText: {
    color: "#86efac",
    fontSize: 13,
    fontWeight: "600",
  },
  section: {
    gap: 10,
  },
  heading: {
    color: "#f8fafc",
    fontSize: 17,
    fontWeight: "700",
  },
  sub: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 19,
  },
  card: {
    backgroundColor: "#0f172a",
    borderColor: "#1e293b",
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    color: "#f8fafc",
    fontSize: 16,
    fontWeight: "700",
  },
  cardCount: {
    color: "#7dd3fc",
    fontSize: 12,
    fontWeight: "600",
  },
  cardDesc: {
    color: "#94a3b8",
    fontSize: 13,
  },
  pillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  itemPill: {
    backgroundColor: "#1e293b",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  itemPillText: {
    color: "#cbd5e1",
    fontSize: 12,
  },
  applyBtn: {
    backgroundColor: "#38bdf8",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
    marginTop: 4,
  },
  applyBtnText: {
    color: "#020617",
    fontSize: 14,
    fontWeight: "700",
  },
  statsCard: {
    backgroundColor: "#0f172a",
    borderColor: "#1e293b",
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  statLabel: {
    color: "#e2e8f0",
    fontSize: 14,
    fontWeight: "500",
  },
  statValue: {
    color: "#94a3b8",
    fontSize: 13,
  },
  resetButton: {
    borderColor: "#334155",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  resetButtonText: {
    color: "#cbd5e1",
    fontSize: 13,
    fontWeight: "600",
  },
});
