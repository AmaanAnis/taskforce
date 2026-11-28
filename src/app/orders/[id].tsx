import { router, useLocalSearchParams } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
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
  forest: "#0B3D2B",
  error: "#B3261E",
};

const STATUSES = [
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "declined",
  "cancelled",
];
const label = (status: string) => status.replace("_", " ");

type Form = {
  title: string;
  description: string;
  city: string;
  contactPhone: string;
  assignedTo: string;
  status: string;
  statusNote: string;
};

type Saved = {
  title: string;
  description: string;
  city: string;
  contactPhone: string;
  assignedTo: string | null;
  status: string;
  statusNote: string | null;
  createdAt: string;
  updatedAt: string;
};

const toForm = (order: Saved): Form => ({
  title: order.title,
  description: order.description,
  city: order.city,
  contactPhone: order.contactPhone,
  assignedTo: order.assignedTo ?? "",
  status: order.status,
  statusNote: order.statusNote ?? "",
});

function Field({
  label: name,
  error,
  ...input
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{name}</Text>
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

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const headerHeight = useHeaderHeight();

  const [saved, setSaved] = useState<Saved | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/orders/${id}`);
      const body = await response.json().catch(() => null);
      if (!response.ok || !body) {
        throw new Error(
          body?.error ?? `Could not load this order (${response.status}).`,
        );
      }
      setSaved(body as Saved);
      setForm(toForm(body as Saved));
      setLoadError(null);
    } catch (e) {
      setLoadError(
        e instanceof Error ? e.message : "Could not load this order.",
      );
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

  const set = (key: keyof Form, value: string) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setNotice(null);
  };

  const save = async () => {
    if (!form || saving) return;
    setSaving(true);
    setErrors({});
    setFormError(null);
    setNotice(null);

    try {
      const response = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        if (body?.fields) setErrors(body.fields);
        setFormError(body?.error ?? `Could not save (${response.status}).`);
        return;
      }
      setSaved(body as Saved);
      setForm(toForm(body as Saved));
      setNotice("Saved.");
    } catch {
      setFormError("Could not reach the server. Check your connection.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      const response = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setFormError(body?.error ?? `Could not delete (${response.status}).`);
        return;
      }
      router.replace("/orders");
    } catch {
      setFormError("Could not reach the server. Check your connection.");
    }
  };

  const confirmRemove = () =>
    Alert.alert("Delete this order?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: remove },
    ]);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
      >
        {!form && !loadError ? (
          <ActivityIndicator color={colors.green} />
        ) : null}
        {loadError ? <Text style={styles.error}>{loadError}</Text> : null}

        {form && saved ? (
          <>
            <Field
              label="Task title"
              value={form.title}
              onChangeText={(t) => set("title", t)}
              maxLength={120}
              error={errors.title}
            />
            <Field
              label="Details"
              value={form.description}
              onChangeText={(t) => set("description", t)}
              maxLength={2000}
              multiline
              error={errors.description}
            />
            <Field
              label="City"
              value={form.city}
              onChangeText={(t) => set("city", t)}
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
              keyboardType="phone-pad"
              maxLength={20}
              error={errors.contactPhone}
            />
            <Field
              label="Assigned to"
              value={form.assignedTo}
              onChangeText={(t) => set("assignedTo", t)}
              placeholder="Team member name"
              maxLength={80}
              error={errors.assignedTo}
            />

            <View style={styles.field}>
              <Text style={styles.label}>Status</Text>
              <View style={styles.chips}>
                {STATUSES.map((value) => {
                  const selected = form.status === value;
                  return (
                    <Pressable
                      key={value}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => set("status", value)}
                      style={[styles.chip, selected && styles.chipSelected]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {label(value)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {errors.status ? (
                <Text style={styles.error}>{errors.status}</Text>
              ) : null}
            </View>

            <Field
              label="Note (required for Declined or Cancelled)"
              value={form.statusNote}
              onChangeText={(t) => set("statusNote", t)}
              placeholder="Reason or message about the status"
              maxLength={500}
              multiline
              error={errors.statusNote}
            />

            {formError ? <Text style={styles.error}>{formError}</Text> : null}
            {notice ? <Text style={styles.muted}>{notice}</Text> : null}

            <Pressable
              accessibilityRole="button"
              disabled={saving}
              onPress={save}
              style={[styles.primary, saving && styles.dim]}
            >
              <Text style={styles.primaryText}>
                {saving ? "Saving…" : "Save changes"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={confirmRemove}
              style={styles.danger}
            >
              <Text style={styles.primaryText}>Delete order</Text>
            </Pressable>

            <Text style={styles.muted}>
              Placed {new Date(saved.createdAt).toLocaleString()}, last changed{" "}
              {new Date(saved.updatedAt).toLocaleString()}
            </Text>
          </>
        ) : null}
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
  multiline: { minHeight: 100, textAlignVertical: "top" },
  inputError: { borderColor: colors.error },
  error: { color: colors.error, fontSize: 13 },
  muted: { color: colors.muted, fontSize: 13 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipSelected: { backgroundColor: colors.forest, borderColor: colors.forest },
  chipText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  chipTextSelected: { color: colors.white },
  primary: {
    backgroundColor: colors.green,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  danger: {
    backgroundColor: colors.error,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  dim: { opacity: 0.7 },
});
