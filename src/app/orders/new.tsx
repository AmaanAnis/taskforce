import { useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { colors } from "@/lib/theme";

type FormState = {
  title: string;
  description: string;
  city: string;
  contactPhone: string;
};
type FieldErrors = Partial<Record<keyof FormState, string>>;

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export default function NewOrder() {
  const headerHeight = useHeaderHeight();

  const [form, setForm] = useState<FormState>({
    title: "",
    description: "",
    city: "",
    contactPhone: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const setField = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async () => {
    if (submitting) return;

    setErrors({});
    setFormError(null);
    setSubmitting(true);

    let response: Response;
    try {
      response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } catch (e) {
      console.warn("Order request failed:", e);
      setFormError(
        "Could not reach the server. Check your connection and try again.",
      );
      setSubmitting(false);
      return;
    }

    const body = await response.json().catch(() => null);
    setSubmitting(false);

    if (!response.ok || !body?.id) {
      if (body?.fields) setErrors(body.fields);
      setFormError(
        body?.error ??
          `The server returned an error (${response.status}). Try again.`,
      );
      return;
    }

    router.replace({ pathname: "/orders/[id]", params: { id: body.id } });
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
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>What needs doing?</Text>

        <Field label="Task title" error={errors.title}>
          <TextInput
            value={form.title}
            onChangeText={(text) => setField("title", text)}
            placeholder="Pay property tax and send receipt"
            placeholderTextColor={colors.muted}
            maxLength={120}
            style={[styles.input, errors.title && styles.inputError]}
          />
        </Field>

        <Field label="Details" error={errors.description}>
          <TextInput
            value={form.description}
            onChangeText={(text) => setField("description", text)}
            placeholder="Where to go, who to meet, documents involved, deadlines"
            placeholderTextColor={colors.muted}
            maxLength={2000}
            multiline
            style={[
              styles.input,
              styles.textarea,
              errors.description && styles.inputError,
            ]}
          />
        </Field>

        <Field label="City in Pakistan" error={errors.city}>
          <TextInput
            value={form.city}
            onChangeText={(text) => setField("city", text)}
            placeholder="Lahore"
            placeholderTextColor={colors.muted}
            autoCapitalize="words"
            maxLength={80}
            style={[styles.input, errors.city && styles.inputError]}
          />
        </Field>

        <Field label="Your WhatsApp number" error={errors.contactPhone}>
          <TextInput
            value={form.contactPhone}
            onChangeText={(text) =>
              setField("contactPhone", text.replace(/[^0-9+\s-]/g, ""))
            }
            placeholder="+44 7700 900123"
            placeholderTextColor={colors.muted}
            keyboardType="phone-pad"
            maxLength={20}
            style={[styles.input, errors.contactPhone && styles.inputError]}
          />
        </Field>

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <Pressable
          accessibilityRole="button"
          disabled={submitting}
          onPress={submit}
          style={({ pressed }) => [
            styles.submit,
            (pressed || submitting) && styles.submitPressed,
          ]}
        >
          <Text style={styles.submitText}>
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
  },
  heading: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
    marginBottom: 20,
  },
  field: { marginBottom: 20 },
  label: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.ink,
  },
  inputError: { borderColor: colors.error },
  textarea: { minHeight: 120, textAlignVertical: "top" },
  error: { color: colors.error, fontSize: 13, marginTop: 6 },
  formError: { color: colors.error, fontSize: 14, marginBottom: 12 },
  submit: {
    backgroundColor: colors.green,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
  },
  submitPressed: { opacity: 0.8 },
  submitText: { color: colors.white, fontSize: 16, fontWeight: "700" },
});
