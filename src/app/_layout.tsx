import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="orders/index" options={{ title: "Orders" }} />
      <Stack.Screen name="orders/new" options={{ title: "New order" }} />
      <Stack.Screen name="orders/[id]/index" options={{ title: "Order" }} />
      <Stack.Screen
        name="orders/[id]/track"
        options={{ title: "Live tracking" }}
      />
      <Stack.Screen
        name="orders/[id]/share"
        options={{ title: "Share location" }}
      />
    </Stack>
  );
}
