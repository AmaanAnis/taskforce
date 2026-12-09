import { router } from "expo-router";
import { Alert } from "react-native";
import { Button } from "@/components/button";
import { Chip, ChipRow } from "@/components/chip";
import { OrderFields } from "@/components/order-fields";
import { TaskforcePicker } from "@/components/taskforce-picker";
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
  taskforceId: order.taskforceId ?? "",
  status: order.status,
  statusNote: order.statusNote ?? "",
});

export function OrderEditor({
  order,
  onSaved,
}: {
  order: Order;
  onSaved: (order: Order) => void;
}) {
  const api = useApi();
  const form = useForm(toForm(order));
  const save = useAction(async () => {
    form.begin();
    const result = await api(
      `/api/admin/orders/${order.id}`,
      withBody("PATCH", form.values),
    );
    if (!result.ok) return form.fail(result, "Could not save");
    onSaved({ ...order, ...(result.body as Partial<Order>) });
    form.setNotice("Saved.");
  });
  const remove = useAction(async () => {
    const result = await api(`/api/admin/orders/${order.id}`, {
      method: "DELETE",
    });
    if (!result.ok) return form.fail(result, "Could not delete");
    router.replace("/admin");
  });
  return (
    <>
      <OrderFields
        values={form.values}
        errors={form.errors}
        onChange={form.set}
      />
      <TaskforcePicker
        value={form.values.taskforceId}
        onChange={(id) => form.set("taskforceId", id)}
        error={form.errors.taskforceId}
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
        onPress={() =>
          Alert.alert("Delete this order?", "This cannot be undone.", [
            { text: "Cancel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: remove.run },
          ])
        }
      />
      <Muted>
        Placed {formatWhen(order.createdAt)}, last changed{" "}
        {formatWhen(order.updatedAt)}
      </Muted>
    </>
  );
}
