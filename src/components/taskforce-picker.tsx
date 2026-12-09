import { Chip, ChipRow } from "@/components/chip";
import { LoadState } from "@/components/load-state";
import { ErrorText, Label } from "@/components/text";
import { useResource } from "@/hooks/use-resource";
import type { TaskforceRow } from "@/utils/order-ui";

export function TaskforcePicker({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (id: string) => void;
  error?: string;
}) {
  const teams = useResource<TaskforceRow[]>("/api/admin/taskforces?active=1");
  return (
    <>
      <Label>Taskforce</Label>
      <LoadState data={teams.data} error={teams.error} />
      <ChipRow>
        <Chip
          label="Unassigned"
          selected={!value}
          onPress={() => onChange("")}
        />
        {teams.data?.map((team) => (
          <Chip
            key={team.id}
            label={team.name}
            selected={value === team.id}
            onPress={() => onChange(team.id)}
          />
        ))}
      </ChipRow>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </>
  );
}
