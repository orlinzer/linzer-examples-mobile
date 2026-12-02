import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { incrementCounter, resetCounter } from "../src/lib/counter";

export default function HomeScreen() {
  const [count, setCount] = useState(0);

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.content}>
        <Text style={styles.badge}>React Native · Expo Router · TypeScript</Text>
        <Text style={styles.title}>linzer-examples-mobile</Text>
        <Text style={styles.subtitle}>
          Clean cross-platform mobile starter ready for feature development, testing, and CI.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Interactive Counter</Text>
          <Text style={styles.count}>{count}</Text>
          <View style={styles.actions}>
            <Pressable
              style={styles.primaryButton}
              onPress={() => setCount((value) => incrementCounter(value))}
            >
              <Text style={styles.primaryButtonText}>Increment</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => setCount(resetCounter())}>
              <Text style={styles.secondaryButtonText}>Reset</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  badge: {
    alignSelf: "flex-start",
    color: "#7dd3fc",
    backgroundColor: "rgba(14, 165, 233, 0.12)",
    borderColor: "rgba(14, 165, 233, 0.35)",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    color: "#f8fafc",
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    marginTop: 12,
    backgroundColor: "#0f172a",
    borderColor: "#1e293b",
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
  },
  cardLabel: {
    color: "#94a3b8",
    fontSize: 13,
    fontWeight: "500",
  },
  count: {
    color: "#f8fafc",
    fontSize: 36,
    fontWeight: "700",
    marginTop: 8,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  primaryButton: {
    backgroundColor: "#38bdf8",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: "#020617",
    fontWeight: "600",
    fontSize: 14,
  },
  secondaryButton: {
    borderColor: "#334155",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  secondaryButtonText: {
    color: "#e2e8f0",
    fontWeight: "600",
    fontSize: 14,
  },
});
