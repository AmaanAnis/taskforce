import { Pressable, StyleSheet, Text, View } from "react-native";
import { StatusPill } from "@/components/status-pill";
import { type OrderSummary, formatWhen } from "@/utils/order-ui";
import { colors } from "@/utils/theme";

export function OrderCard({
  order,
  onPress,
}: {
  order: OrderSummary;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <Text style={styles.title}>{order.title}</Text>
        <StatusPill status={order.status} />
      </View>
      <Text style={styles.meta}>
        {order.city}
        {order.taskforceName ? `, with ${order.taskforceName}` : ""}
      </Text>
      <Text style={styles.small}>{formatWhen(order.createdAt)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  pressed: { backgroundColor: "rgba(15,107,69,0.06)" },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  title: { flex: 1, color: colors.ink, fontSize: 16, fontWeight: "700" },
  meta: { color: colors.muted, fontSize: 14 },
  small: { color: colors.muted, fontSize: 12 },
});
