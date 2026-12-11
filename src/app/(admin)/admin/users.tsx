import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/button";
import { Chip, ChipRow } from "@/components/chip";
import { LoadState } from "@/components/load-state";
import { Screen } from "@/components/screen";
import { ErrorText, Muted } from "@/components/text";
import { TextField } from "@/components/text-field";
import { useAction } from "@/hooks/use-action";
import { errorMessage, useApi, withBody } from "@/hooks/use-api";
import { useMe } from "@/hooks/use-me";
import { useResource } from "@/hooks/use-resource";
import { formatWhen, type UserRow } from "@/utils/order-ui";
import { type Role, roles } from "@/utils/roles";
import { colors } from "@/utils/theme";

const roleLabels: Record<Role, string> = {
  customer: "Customer",
  taskforce: "Taskforce leader",
  admin: "Admin",
};

export default function Users() {
  const api = useApi();
  const { me } = useMe();
  const [filter, setFilter] = useState<Role | "all">("all");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const query = [
    filter !== "all" ? `role=${filter}` : "",
    search ? `q=${encodeURIComponent(search)}` : "",
  ]
    .filter(Boolean)
    .join("&");
  const users = useResource<UserRow[]>(
    `/api/admin/users${query ? `?${query}` : ""}`,
  );

  const change = useAction(
    async (id: string, patch: { role?: Role; disabled?: boolean }) => {
      setError(null);
      const result = await api(
        `/api/admin/users/${id}`,
        withBody("PATCH", patch),
      );
      if (!result.ok)
        setError(errorMessage(result, "Could not update the user"));
      await users.refresh();
    },
  );

  const chooseRole = async (user: UserRow, role: Role) => {
    if (user.role === role) return;
    setError(null);
    const who = user.name ?? user.email ?? "This user";

    if (role === "taskforce") {
      // A taskforce leader belongs to a named taskforce, so create one.
      if (user.role === "admin") {
        const result = await api(
          `/api/admin/users/${user.id}`,
          withBody("PATCH", { role: "customer" }),
        );
        if (!result.ok) {
          setError(errorMessage(result, "Could not update the user"));
          return;
        }
        await users.refresh();
      }
      router.navigate({
        pathname: "/admin/taskforces",
        params: { leader: user.id, leaderName: who },
      });
      return;
    }

    const taskforceId = user.taskforceId;
    if (taskforceId) {
      Alert.alert(
        `${who} leads ${user.taskforceName}`,
        "Replace the leader or delete that taskforce before changing this role.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open taskforce",
            onPress: () =>
              router.navigate({
                pathname: "/admin/taskforces/[id]",
                params: { id: taskforceId },
              }),
          },
        ],
      );
      return;
    }
    change.run(user.id, { role });
  };

  return (
    <Screen refreshing={users.refreshing} onRefresh={users.refresh}>
      <TextField
        label="Search users"
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => setSearch(draft.trim())}
        returnKeyType="search"
        placeholder="Name or email"
      />
      <ChipRow>
        <Chip
          label="All"
          selected={filter === "all"}
          onPress={() => setFilter("all")}
        />
        {roles.map((role) => (
          <Chip
            key={role}
            label={roleLabels[role]}
            selected={filter === role}
            onPress={() => setFilter(role)}
          />
        ))}
      </ChipRow>

      {error ? <ErrorText>{error}</ErrorText> : null}
      <LoadState data={users.data} error={users.error} />
      {users.data?.length === 0 ? <Muted>No users match.</Muted> : null}

      {users.data?.map((user) => {
        const isMe = user.id === me?.id;
        return (
          <View key={user.id} style={styles.card}>
            <Text style={styles.name}>
              {user.name ?? user.email ?? user.id}
            </Text>
            {user.name && user.email ? (
              <Text style={styles.meta}>{user.email}</Text>
            ) : null}
            <Text style={styles.meta}>
              Joined {formatWhen(user.createdAt)}
              {user.disabled ? ", account disabled" : ""}
              {user.taskforceName ? `, leads ${user.taskforceName}` : ""}
            </Text>

            <ChipRow>
              {roles.map((role) => (
                <Chip
                  key={role}
                  label={roleLabels[role]}
                  selected={user.role === role}
                  onPress={() => !isMe && chooseRole(user, role)}
                />
              ))}
            </ChipRow>

            {isMe ? (
              <Text style={styles.meta}>
                This is you. Ask another admin to change your access.
              </Text>
            ) : (
              <Button
                title={user.disabled ? "Enable account" : "Disable account"}
                variant={user.disabled ? "primary" : "secondary"}
                loading={change.pending}
                onPress={() =>
                  change.run(user.id, { disabled: !user.disabled })
                }
              />
            )}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  name: { color: colors.ink, fontSize: 16, fontWeight: "700" },
  meta: { color: colors.muted, fontSize: 13 },
});
