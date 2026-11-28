import { router } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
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

type Form = {
  title: string;
  description: string;
  city: string;
  contactPhone: string;
};

function Field({
  label,
  error,
  ...input
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        {...input}
        style={[
          styles.input,
          input.multiline && styles.multiline,
          error && styles.inputError,
        ]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export default function NewOrder() {
  const headerHeight = useHeaderHeight();
  const [form, setForm] = useState<Form>({
    title: "",
    description: "",
    city: "",
    contactPhone: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof Form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async () => {
    if (submitting) return;
    setErrors({});
    setFormError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        if (body?.fields) setErrors(body.fields);
        setFormError(
          body?.error ?? `Could not place the order (${response.status}).`,
        );
        return;
      }
      router.replace("/orders");
    } catch {
      setFormError("Could not reach the server. Check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Field
          label="Task title"
          value={form.title}
          onChangeText={(t) => set("title", t)}
          placeholder="Pay property tax and send receipt"
          maxLength={120}
          error={errors.title}
        />
        <Field
          label="Details"
          value={form.description}
          onChangeText={(t) => set("description", t)}
          placeholder="Where to go, who to meet, documents involved, deadlines"
          maxLength={2000}
          multiline
          error={errors.description}
        />
        <Field
          label="City in Pakistan"
          value={form.city}
          onChangeText={(t) => set("city", t)}
          placeholder="Lahore"
          autoCapitalize="words"
          maxLength={80}
          error={errors.city}
        />
        <Field
          label="WhatsApp number"
          value={form.contactPhone}
          onChangeText={(t) =>
            set("contactPhone", t.replace(/[^0-9+\s-]/g, ""))
          }
          placeholder="+44 7700 900123"
          keyboardType="phone-pad"
          maxLength={20}
          error={errors.contactPhone}
        />

        {formError ? <Text style={styles.error}>{formError}</Text> : null}

        <Pressable
          accessibilityRole="button"
          disabled={submitting}
          onPress={submit}
          style={[styles.primary, submitting && styles.dim]}
        >
          <Text style={styles.primaryText}>
            {submitting ? "Placing order…" : "Place order"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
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
    gap: 16,
  },
  field: { gap: 6 },
  label: { color: colors.ink, fontSize: 15, fontWeight: "700" },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.ink,
  },
  multiline: { minHeight: 110, textAlignVertical: "top" },
  inputError: { borderColor: colors.error },
  error: { color: colors.error, fontSize: 13 },
  primary: {
    backgroundColor: colors.green,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  dim: { opacity: 0.7 },
});
