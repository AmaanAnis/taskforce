import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { Button } from "@/components/button";
import { Chip, ChipRow } from "@/components/chip";
import { LoadState } from "@/components/load-state";
import { Screen } from "@/components/screen";
import { ErrorText, Label, Muted } from "@/components/text";
import { TextField } from "@/components/text-field";
import { UserPicker } from "@/components/user-picker";
import { useAction } from "@/hooks/use-action";
import { useApi, withBody } from "@/hooks/use-api";
import { useForm } from "@/hooks/use-form";
import { useResource } from "@/hooks/use-resource";
import type { TaskforceRow } from "@/utils/order-ui";

function Editor({
  team,
  refresh,
}: {
  team: TaskforceRow;
  refresh: () => Promise<unknown>;
}) {
  const api = useApi();
  const form = useForm({
    name: team.name,
    phone: team.phone ?? "",
    city: team.city ?? "",
    leaderId: "",
  });
  const [active, setActive] = useState(team.active);
  const save = useAction(async () => {
    form.begin();
    const result = await api(
      `/api/admin/taskforces/${team.id}`,
      withBody("PATCH", { ...form.values, active }),
    );
    if (!result.ok) return form.fail(result, "Could not save");
    form.set("leaderId", "");
    form.setNotice("Saved.");
    await refresh();
  });
  const remove = useAction(async () => {
    const result = await api(`/api/admin/taskforces/${team.id}`, {
      method: "DELETE",
    });
    if (!result.ok) return form.fail(result, "Could not delete");
    router.replace("/admin/taskforces");
  });
  return (
    <>
      <TextField
        label="Name"
        value={form.values.name}
        onChangeText={(value) => form.set("name", value)}
        maxLength={80}
        error={form.errors.name}
      />
      <TextField
        label="Phone"
        value={form.values.phone}
        onChangeText={(value) => form.set("phone", value)}
        maxLength={30}
        error={form.errors.phone}
      />
      <TextField
        label="City or area"
        value={form.values.city}
        onChangeText={(value) => form.set("city", value)}
        maxLength={80}
        error={form.errors.city}
      />
      <Label>Status</Label>
      <ChipRow>
        <Chip
          label="Active"
          selected={active}
          onPress={() => setActive(true)}
        />
        <Chip
          label="Inactive"
          selected={!active}
          onPress={() => setActive(false)}
        />
      </ChipRow>
      <Muted>
        Current leader: {team.leaderName ?? team.leaderEmail ?? team.leaderId}
      </Muted>
      <UserPicker
        label="Replace the leader (optional)"
        value={form.values.leaderId}
        onChange={(id) => form.set("leaderId", id)}
        error={form.errors.leaderId}
      />
      {form.formError ? <ErrorText>{form.formError}</ErrorText> : null}
      {form.notice ? <Muted>{form.notice}</Muted> : null}
      <Button title="Save changes" loading={save.pending} onPress={save.run} />
      <Button
        title="Delete taskforce"
        variant="danger"
        loading={remove.pending}
        onPress={() =>
          Alert.alert(
            "Delete this taskforce?",
            "Its leader becomes a customer account.",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: remove.run },
            ],
          )
        }
      />
    </>
  );
}

export default function TaskforceEdit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const teams = useResource<TaskforceRow[]>("/api/admin/taskforces");
  const team = teams.data?.find((row) => row.id === id);
  return (
    <Screen refreshing={teams.refreshing} onRefresh={teams.refresh}>
      <LoadState data={teams.data} error={teams.error} />
      {teams.data && !team ? <ErrorText>Taskforce not found.</ErrorText> : null}
      {team ? (
        <Editor key={team.id} team={team} refresh={teams.refresh} />
      ) : null}
    </Screen>
  );
}
