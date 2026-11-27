import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { orders } from "@/db/schema";
import { colors } from "@/lib/theme";

type Order = Pick<
  typeof orders.$inferSelect,
  "id" | "title" | "description" | "city" | "status"
>;

const statusLabels: Record<Order["status"], string> = {
  received: "Received",
  assigned: "Assigned",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/orders/${id}`);
      const body = await response.json();
      if (!response.ok)
        throw new Error(body.error ?? "Could not load this order.");
      setOrder(body as Order);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this order.");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} />
      }
    >
      {!order && !error ? (
        <ActivityIndicator style={styles.loader} color={colors.green} />
      ) : null}

      {!order && error ? (
        <View>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={load}
            style={styles.secondary}
          >
            <Text style={styles.secondaryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {order ? (
        <View>
          <Text style={styles.heading}>We’ve got your order.</Text>
          <Text style={styles.body}>
            Pull down to refresh. This page updates as your task moves forward.
          </Text>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.panel}>
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                {statusLabels[order.status]}
              </Text>
            </View>
            <Text style={styles.title}>{order.title}</Text>
            <Text style={styles.meta}>In {order.city}</Text>
            <Text style={styles.description}>{order.description}</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/")}
            style={styles.secondary}
          >
            <Text style={styles.secondaryText}>Back to home</Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 48,
  },
  loader: { marginTop: 48 },
  heading: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 8 },
  panel: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 18,
    marginTop: 20,
  },
  statusPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.marigoldSoft,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.marigold,
  },
  statusText: { color: colors.ink, fontSize: 12, fontWeight: "600" },
  title: { color: colors.ink, fontSize: 18, fontWeight: "700" },
  meta: { color: colors.muted, fontSize: 14, marginTop: 4 },
  description: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
  },
  errorText: { color: colors.error, fontSize: 15, marginTop: 16 },
  secondary: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
  },
  secondaryText: { color: colors.ink, fontSize: 16, fontWeight: "600" },
});
