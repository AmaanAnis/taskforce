import { router } from "expo-router";
import { Alert } from "react-native";
import { Button } from "@/components/button";
import { Chip, ChipRow } from "@/components/chip";
import { OrderFields } from "@/components/order-fields";
import { ErrorText, Label, Muted } from "@/components/text";
import { TextField } from "@/components/text-field";
import { useAction } from "@/hooks/use-action";
import { useApi, withBody } from "@/hooks/use-api";
import { useForm } from "@/hooks/use-form";
import {
  type Order,
  formatWhen,
  statusLabels,
  statusList,
} from "@/utils/order-ui";

const toForm = (order: Order) => ({
  title: order.title,
  description: order.description,
  city: order.city,
  contactPhone: order.contactPhone,
  assignedTo: order.assignedTo ?? "",
  status: order.status,
  statusNote: order.statusNote ?? "",
});

type Props = { order: Order; onSaved: (order: Order) => void };

export function OrderEditor({ order, onSaved }: Props) {
  const api = useApi();
  const form = useForm(toForm(order));

  const save = useAction(async () => {
    form.begin();
    const result = await api(
      `/api/orders/${order.id}`,
      withBody("PATCH", form.values),
    );
    if (!result.ok) {
      form.fail(result, "Could not save");
      return;
    }
    onSaved(result.body as Order);
    form.setNotice("Saved.");
  });

  const remove = useAction(async () => {
    const result = await api(`/api/orders/${order.id}`, { method: "DELETE" });
    if (!result.ok) {
      form.fail(result, "Could not delete");
      return;
    }
    router.replace("/orders");
  });

  const confirmRemove = () =>
    Alert.alert("Delete this order?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: remove.run },
    ]);

  return (
    <>
      <OrderFields
        values={form.values}
        errors={form.errors}
        onChange={form.set}
      />

      <TextField
        label="Assigned to"
        value={form.values.assignedTo}
        onChangeText={(t) => form.set("assignedTo", t)}
        placeholder="Team member name"
        maxLength={80}
        error={form.errors.assignedTo}
      />

      <Label>Status</Label>
      <ChipRow>
        {statusList.map((value) => (
          <Chip
            key={value}
            label={statusLabels[value]}
            selected={form.values.status === value}
            onPress={() => form.set("status", value)}
          />
        ))}
      </ChipRow>
      {form.errors.status ? <ErrorText>{form.errors.status}</ErrorText> : null}

      <TextField
        label="Note (required for Declined or Cancelled)"
        value={form.values.statusNote}
        onChangeText={(t) => form.set("statusNote", t)}
        placeholder="Reason or message about the status"
        maxLength={500}
        multiline
        error={form.errors.statusNote}
      />

      {form.formError ? <ErrorText>{form.formError}</ErrorText> : null}
      {form.notice ? <Muted>{form.notice}</Muted> : null}

      <Button title="Save changes" loading={save.pending} onPress={save.run} />
      <Button
        title="Delete order"
        variant="danger"
        loading={remove.pending}
        onPress={confirmRemove}
      />
      <Button
        title="Track on map"
        variant="secondary"
        onPress={() =>
          router.navigate({
            pathname: "/orders/[id]/track",
            params: { id: order.id },
          })
        }
      />
      <Button
        title="Share my location (driver)"
        variant="secondary"
        onPress={() =>
          router.navigate({
            pathname: "/orders/[id]/share",
            params: { id: order.id },
          })
        }
      />

      <Muted>
        Placed {formatWhen(order.createdAt)}, last changed{" "}
        {formatWhen(order.updatedAt)}
      </Muted>
    </>
  );
}
