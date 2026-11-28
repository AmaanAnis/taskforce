import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const colors = {
  ink: "#14221C",
  muted: "#5E6E66",
  line: "#D8E0DA",
  paper: "#F2F5F1",
  white: "#FFFFFF",
  green: "#0F6B45",
  error: "#B3261E",
};

type Row = {
  id: string;
  title: string;
  city: string;
  status: string;
  assignedTo: string | null;
  createdAt: string;
};

const label = (status: string) => status.replace("_", " ");

export default function Orders() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/orders");
      const body = await response.json().catch(() => null);
      if (!response.ok || !Array.isArray(body)) {
        throw new Error(
          body?.error ?? `Could not load orders (${response.status}).`,
        );
      }
      setRows(body as Row[]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load orders.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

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
      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate("/orders/new")}
        style={styles.primary}
      >
        <Text style={styles.primaryText}>New order</Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!rows && !error ? <ActivityIndicator color={colors.green} /> : null}
      {rows?.length === 0 ? (
        <Text style={styles.muted}>No orders yet.</Text>
      ) : null}

      {rows?.map((order) => (
        <Pressable
          key={order.id}
          accessibilityRole="button"
          onPress={() =>
            router.navigate({
              pathname: "/orders/[id]",
              params: { id: order.id },
            })
          }
          style={styles.card}
        >
          <View style={styles.top}>
            <Text style={styles.title}>{order.title}</Text>
            <Text style={styles.status}>{label(order.status)}</Text>
          </View>
          <Text style={styles.muted}>
            {order.city}
            {order.assignedTo ? `, with ${order.assignedTo}` : ""}
          </Text>
          <Text style={styles.small}>
            {new Date(order.createdAt).toLocaleString()}
          </Text>
        </Pressable>
      ))}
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
    gap: 12,
  },
  primary: {
    backgroundColor: colors.green,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  top: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  title: { flex: 1, color: colors.ink, fontSize: 16, fontWeight: "700" },
  status: {
    color: colors.green,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  muted: { color: colors.muted, fontSize: 14 },
  small: { color: colors.muted, fontSize: 12 },
  error: { color: colors.error, fontSize: 14 },
});
