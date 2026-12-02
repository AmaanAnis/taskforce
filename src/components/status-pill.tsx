import { StyleSheet, Text, View } from "react-native";
import { type OrderStatus, statusLabels } from "@/utils/order-ui";
import { colors } from "@/utils/theme";

const tint: Partial<Record<OrderStatus, string>> = {
  completed: "#D7EFE2",
  declined: "#F6D9D6",
  cancelled: "#F6D9D6",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: tint[status] ?? colors.marigoldSoft },
      ]}
    >
      <Text style={styles.text}>{statusLabels[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  text: { color: colors.ink, fontSize: 12, fontWeight: "600" },
});
