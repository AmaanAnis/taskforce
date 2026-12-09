import { Text } from "react-native";
import { Chip, ChipRow } from "@/components/chip";
import { LoadState } from "@/components/load-state";
import { Screen } from "@/components/screen";
import { Muted } from "@/components/text";
import { useAction } from "@/hooks/use-action";
import { useApi, withBody } from "@/hooks/use-api";
import { useMe } from "@/hooks/use-me";
import { useResource } from "@/hooks/use-resource";
import { roles } from "@/utils/roles";
import type { UserRow } from "@/utils/order-ui";

export default function Users() {
  const api = useApi(); const { me } = useMe(); const users = useResource<UserRow[]>("/api/admin/users");
  const change = useAction(async (id: string, body: object) => { const result = await api(`/api/admin/users/${id}`, withBody("PATCH", body)); if (result.ok) await users.refresh(); });
  return <Screen refreshing={users.refreshing} onRefresh={users.refresh}><LoadState data={users.data} error={users.error} />{users.data?.map((user) => { const isMe = me?.id === user.id; return <><Text key={`${user.id}-name`}>{user.name ?? user.email ?? user.id}</Text><Muted>{user.role}{user.disabled ? " · disabled" : ""}{user.role === "taskforce" ? ` · Leads: ${user.taskforceName ?? "no taskforce"}` : ""}</Muted><ChipRow key={user.id}>{roles.filter((role) => role !== "taskforce").map((role) => <Chip key={role} label={role} selected={user.role === role} onPress={() => { if (!isMe && user.role !== role) void change.run(user.id, { role }); }} />)}<Chip label={user.disabled ? "Enable" : "Disable"} selected={user.disabled} onPress={() => { if (!isMe) void change.run(user.id, { disabled: !user.disabled }); }} /></ChipRow></>; })}</Screen>;
}
