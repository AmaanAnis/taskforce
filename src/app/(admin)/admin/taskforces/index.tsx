import { router } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { Button } from "@/components/button";
import { LoadState } from "@/components/load-state";
import { Screen } from "@/components/screen";
import { ErrorText, Heading, Muted } from "@/components/text";
import { TextField } from "@/components/text-field";
import { UserPicker } from "@/components/user-picker";
import { useAction } from "@/hooks/use-action";
import { useApi, withBody } from "@/hooks/use-api";
import { useForm } from "@/hooks/use-form";
import { useResource } from "@/hooks/use-resource";
import { colors } from "@/utils/theme";
import type { TaskforceRow } from "@/utils/order-ui";

export default function Taskforces() {
  const api = useApi();
  const teams = useResource<TaskforceRow[]>("/api/admin/taskforces");
  const params = useLocalSearchParams<{
    leader?: string;
    leaderName?: string;
  }>();
  const form = useForm({
    name: "",
    phone: "",
    city: "",
    leaderId: params.leader ?? "",
  });

  useEffect(() => {
    if (params.leader) form.set("leaderId", params.leader);
  }, [params.leader]); // eslint-disable-line react-hooks/exhaustive-deps
  const create = useAction(async () => {
    form.begin();
    const result = await api(
      "/api/admin/taskforces",
      withBody("POST", form.values),
    );
    if (!result.ok) return form.fail(result, "Could not create the taskforce");
    form.set("name", "");
    form.set("phone", "");
    form.set("city", "");
    form.set("leaderId", "");
    form.setNotice("Created.");
    await teams.refresh();
  });
  return (
    <Screen refreshing={teams.refreshing} onRefresh={teams.refresh}>
      <Heading>New taskforce</Heading>
      <TextField
        label="Name"
        value={form.values.name}
        onChangeText={(value) => form.set("name", value)}
        maxLength={80}
        error={form.errors.name}
      />
      <TextField
        label="Phone (optional)"
        value={form.values.phone}
        onChangeText={(value) => form.set("phone", value)}
        maxLength={30}
        error={form.errors.phone}
      />
      <TextField
        label="City or area (optional)"
        value={form.values.city}
        onChangeText={(value) => form.set("city", value)}
        maxLength={80}
        error={form.errors.city}
      />
      {params.leader && form.values.leaderId === params.leader ? (
        <Muted>Selected leader: {params.leaderName}</Muted>
      ) : null}
      <UserPicker
        label="Leader (the one login for this taskforce)"
        value={form.values.leaderId}
        onChange={(id) => form.set("leaderId", id)}
        error={form.errors.leaderId}
      />
      {form.formError ? <ErrorText>{form.formError}</ErrorText> : null}
      <Button
        title="Create taskforce"
        loading={create.pending}
        onPress={create.run}
      />
      <Heading style={{ fontSize: 20 }}>All taskforces</Heading>
      <LoadState data={teams.data} error={teams.error} />
      {teams.data?.map((team) => (
        <Pressable
          key={team.id}
          style={styles.card}
          onPress={() =>
            router.navigate({
              pathname: "/admin/taskforces/[id]",
              params: { id: team.id },
            })
          }
        >
          <Text style={styles.name}>
            {team.name}
            {team.active ? "" : " (inactive)"}
          </Text>
          <Muted>
            Leader: {team.leaderName ?? team.leaderEmail ?? team.leaderId}
          </Muted>
        </Pressable>
      ))}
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
    gap: 4,
  },
  name: { color: colors.ink, fontSize: 16, fontWeight: "700" },
});
