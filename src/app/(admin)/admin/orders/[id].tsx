import { useLocalSearchParams } from "expo-router";
import { OrderEditor } from "@/components/order-editor";
import { LoadState } from "@/components/load-state";
import { Screen } from "@/components/screen";
import { Muted } from "@/components/text";
import { useResource } from "@/hooks/use-resource";
import type { Order } from "@/utils/order-ui";

export default function AdminOrder() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useResource<Order>(`/api/orders/${id}`);
  return (
    <Screen refreshing={order.refreshing} onRefresh={order.refresh}>
      <LoadState data={order.data} error={order.error} />
      {order.data?.declines?.length ? (
        <Muted>
          Passed on by:{" "}
          {order.data.declines
            .map((item) => `${item.taskforceName} (${item.reason})`)
            .join("; ")}
        </Muted>
      ) : null}
      {order.data ? (
        <OrderEditor
          key={order.data.id}
          order={order.data}
          onSaved={(saved) => order.setData(saved)}
        />
      ) : null}
    </Screen>
  );
}
