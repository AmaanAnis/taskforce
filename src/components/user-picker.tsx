import { useState } from "react";
import { Chip, ChipRow } from "@/components/chip";
import { LoadState } from "@/components/load-state";
import { ErrorText, Muted } from "@/components/text";
import { TextField } from "@/components/text-field";
import { useResource } from "@/hooks/use-resource";
import type { UserRow } from "@/utils/order-ui";

export function UserPicker({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
  error?: string;
}) {
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const users = useResource<UserRow[]>(
    `/api/admin/users?candidates=1${search ? `&q=${encodeURIComponent(search)}` : ""}`,
  );
  return (
    <>
      <TextField
        label={label}
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => setSearch(draft.trim())}
        returnKeyType="search"
        placeholder="Search by name or email"
      />
      <LoadState data={users.data} error={users.error} />
      {users.data?.length === 0 ? (
        <Muted>No available users. They must sign up first.</Muted>
      ) : null}
      <ChipRow>
        {users.data?.slice(0, 20).map((user) => (
          <Chip
            key={user.id}
            label={user.name ?? user.email ?? user.id}
            selected={value === user.id}
            onPress={() => onChange(user.id)}
          />
        ))}
      </ChipRow>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </>
  );
}
