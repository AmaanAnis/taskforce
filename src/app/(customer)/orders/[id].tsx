import { useLocalSearchParams } from "expo-router";
import { Button } from "@/components/button";
import { LoadState } from "@/components/load-state";
import { Screen } from "@/components/screen";
import { Heading, Muted } from "@/components/text";
import { useResource } from "@/hooks/use-resource";
import { formatWhen, type Order } from "@/utils/order-ui";

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useResource<Order>(`/api/orders/${id}`);
  return (
    <Screen refreshing={order.refreshing} onRefresh={order.refresh}>
      <LoadState data={order.data} error={order.error} />
      {order.data ? (
        <>
          <Heading>{order.data.title}</Heading>
          <Muted>
            {order.data.city} · {order.data.status}
          </Muted>
          <Muted>{order.data.description}</Muted>
          <Muted>
            {order.data.taskforceName
              ? `Handled by ${order.data.taskforceName}`
              : "Waiting for a taskforce"}
          </Muted>
          {order.data.statusNote ? (
            <Muted>{order.data.statusNote}</Muted>
          ) : null}
          <Muted>Updated {formatWhen(order.data.updatedAt)}</Muted>
          <Button
            title="Refresh"
            variant="secondary"
            onPress={() => {
              void order.refresh();
            }}
          />
        </>
      ) : null}
    </Screen>
  );
}
