import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors } from "@/utils/theme";

type Props = {
  title: string;
  onPress: () => void | Promise<void>;
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
}: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        (pressed || inactive) && styles.dim,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "secondary" ? colors.ink : colors.white}
        />
      ) : (
        <Text
          style={[styles.text, variant === "secondary" && styles.textSecondary]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: colors.green },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  danger: { backgroundColor: colors.error },
  dim: { opacity: 0.7 },
  text: { color: colors.white, fontSize: 16, fontWeight: "700" },
  textSecondary: { color: colors.ink },
});
