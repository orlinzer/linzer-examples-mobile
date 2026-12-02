import { Tabs } from "expo-router";
import { Text } from "react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#0f172a" },
        headerTintColor: "#f8fafc",
        tabBarStyle: {
          backgroundColor: "#0f172a",
          borderTopColor: "#1e293b",
        },
        tabBarActiveTintColor: "#38bdf8",
        tabBarInactiveTintColor: "#94a3b8",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Checklist",
          headerTitle: "Smart Grocery Checklist",
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 16 }}>✓</Text>,
        }}
      />
      <Tabs.Screen
        name="templates"
        options={{
          title: "Templates",
          headerTitle: "Templates & Aisle Stats",
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 16 }}>☰</Text>,
        }}
      />
    </Tabs>
  );
}
