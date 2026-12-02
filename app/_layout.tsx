import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GroceryProvider } from "@/state/GroceryContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GroceryProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: "#0f172a" },
            headerTintColor: "#f8fafc",
            contentStyle: { backgroundColor: "#020617" },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="add"
            options={{
              title: "Add Grocery Item",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="item/[id]"
            options={{
              title: "Item Details",
            }}
          />
        </Stack>
      </GroceryProvider>
    </SafeAreaProvider>
  );
}
