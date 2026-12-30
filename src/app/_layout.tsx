import { ClerkProvider } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { Stack } from "expo-router";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
if (!publishableKey)
  throw new Error("Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to .env");

export default function RootLayout() {
  return (
    <ClerkProvider
      publishableKey={publishableKey ?? ""}
      tokenCache={tokenCache}
    >
      <Stack>
        <Stack.Screen name="index" options={{ title: "taskforce" }} />
        <Stack.Screen name="(auth)/sign-in" options={{ title: "Sign in" }} />
        <Stack.Screen
          name="(customer)/orders/index"
          options={{ title: "My orders" }}
        />
        <Stack.Screen
          name="(customer)/orders/new"
          options={{ title: "New order" }}
        />
        <Stack.Screen
          name="(customer)/orders/[id]"
          options={{ title: "Order" }}
        />
        <Stack.Screen
          name="(taskforce)/queue/index"
          options={{ title: "Taskforce queue" }}
        />
        <Stack.Screen
          name="(taskforce)/queue/[id]"
          options={{ title: "Order" }}
        />
        <Stack.Screen name="(admin)/admin/index" options={{ title: "Admin" }} />
        <Stack.Screen
          name="(admin)/admin/orders/[id]"
          options={{ title: "Manage order" }}
        />
        <Stack.Screen name="(admin)/admin/users" options={{ title: "Users" }} />
        <Stack.Screen
          name="(admin)/admin/taskforces/index"
          options={{ title: "Taskforces" }}
        />
        <Stack.Screen
          name="(admin)/admin/taskforces/[id]"
          options={{ title: "Taskforce" }}
        />
      </Stack>
    </ClerkProvider>
  );
}
