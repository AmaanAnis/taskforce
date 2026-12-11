import { useLocalSearchParams } from "expo-router";
import { Button } from "@/components/button";
import { LoadState } from "@/components/load-state";
import { Screen } from "@/components/screen";
import { ErrorText, Heading, Muted } from "@/components/text";
import { TextField } from "@/components/text-field";
import { useAction } from "@/hooks/use-action";
import { useApi, withBody } from "@/hooks/use-api";
import { useMe } from "@/hooks/use-me";
import { useResource } from "@/hooks/use-resource";
import { useState } from "react";
import type { Order } from "@/utils/order-ui";

export default function QueueOrder() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const { me } = useMe();
  const order = useResource<Order>(`/api/orders/${id}`);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const act = useAction(async (body: object) => {
    setError(null);
    const result = await api(
      `/api/taskforce/orders/${id}`,
      withBody("POST", body),
    );
    if (!result.ok)
      return setError(result.body?.error ?? "Could not update this order.");
    await order.refresh();
  });
  const progress = useAction(async (status: "in_progress" | "completed") => {
    setError(null);
    const result = await api(
      `/api/taskforce/orders/${id}`,
      withBody("PATCH", { status }),
    );
    if (!result.ok)
      return setError(result.body?.error ?? "Could not update this order.");
    await order.refresh();
  });
  const mine =
    !!me?.taskforce &&
    order.data?.taskforceId === me.taskforce.id &&
    (order.data.status === "accepted" || order.data.status === "in_progress");
  return (
    <Screen refreshing={order.refreshing} onRefresh={order.refresh}>
      <LoadState data={order.data} error={order.error} />
      {order.data ? (
        <>
          <Heading>{order.data.title}</Heading>
          <Muted>{order.data.description}</Muted>
          <Muted>Customer: {order.data.customerName ?? "Unavailable"}</Muted>
          {order.data.status === "pending" ? (
            <>
              <Button
                title="Accept order"
                loading={act.pending}
                onPress={() => act.run({ action: "accept" })}
              />
              <TextField
                label="Reason for passing"
                value={reason}
                onChangeText={setReason}
                maxLength={500}
                multiline
              />
              <Button
                title="Pass on this order"
                variant="secondary"
                loading={act.pending}
                onPress={() => act.run({ action: "decline", reason })}
              />
            </>
          ) : null}
          {mine ? (
            <>
              <Button
                title="Mark in progress"
                loading={progress.pending}
                onPress={() => progress.run("in_progress")}
              />
              <Button
                title="Mark completed"
                loading={progress.pending}
                onPress={() => progress.run("completed")}
              />
            </>
          ) : null}
          {error ? <ErrorText>{error}</ErrorText> : null}
        </>
      ) : null}
    </Screen>
  );
}
