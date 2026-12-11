import { useHostedAuth } from "@clerk/expo/hosted-auth";
import { router } from "expo-router";
import { useState } from "react";
import { StatusBar, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Body, ErrorText, Muted } from "@/components/text";
import { colors } from "@/utils/theme";

export function Welcome() {
  const insets = useSafeAreaInsets();
  const { startHostedAuth } = useHostedAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const continueWithGoogle = async () => {
    setBusy(true);
    setError(null);
    try {
      // Resolves with no session if the user closes the browser sheet.
      await startHostedAuth({ mode: "sign-in" });
    } catch {
      setError("Could not complete sign-in. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <StatusBar barStyle="light-content" />
      <View style={styles.top}>
        <Text style={styles.brand}>taskforce</Text>
        <Text style={styles.headline}>
          Get things done in Pakistan, from wherever you are.
        </Text>
        <Body style={styles.sub}>
          Sign in to place an order and follow it until it is done.
        </Body>
      </View>

      <View style={styles.actions}>
        {error ? <ErrorText style={styles.error}>{error}</ErrorText> : null}
        <Button
          title="Continue with Google"
          loading={busy}
          onPress={continueWithGoogle}
        />
        <Button
          title="Continue with email"
          variant="secondary"
          onPress={() => router.navigate("/sign-in")}
        />
        <Muted style={styles.note}>New accounts start as customers.</Muted>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.forest,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  top: { gap: 14 },
  brand: {
    color: colors.white,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headline: {
    color: colors.white,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: "800",
    letterSpacing: -1,
  },
  sub: { color: "#BFD8CA", fontSize: 16, lineHeight: 24 },
  actions: { gap: 12, width: "100%", maxWidth: 420, alignSelf: "center" },
  error: { color: "#FFB4AB" },
  note: { color: "#BFD8CA", textAlign: "center" },
});
