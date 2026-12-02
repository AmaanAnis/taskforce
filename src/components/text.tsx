import { StyleSheet, Text, type TextProps } from "react-native";
import { colors } from "@/utils/theme";

export const Heading = (p: TextProps) => (
  <Text {...p} style={[styles.heading, p.style]} />
);
export const Label = (p: TextProps) => (
  <Text {...p} style={[styles.label, p.style]} />
);
export const Body = (p: TextProps) => (
  <Text {...p} style={[styles.body, p.style]} />
);
export const Muted = (p: TextProps) => (
  <Text {...p} style={[styles.muted, p.style]} />
);
export const ErrorText = (p: TextProps) => (
  <Text {...p} style={[styles.error, p.style]} />
);

const styles = StyleSheet.create({
  heading: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  label: { color: colors.ink, fontSize: 15, fontWeight: "700" },
  body: { color: colors.ink, fontSize: 15, lineHeight: 22 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  error: { color: colors.error, fontSize: 14 },
});
