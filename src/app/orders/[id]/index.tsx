import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { LoadState } from "@/components/load-state";
import { OrderEditor } from "@/components/order-editor";
import { Screen } from "@/components/screen";
import { useResource } from "@/hooks/use-resource";
import type { Order } from "@/utils/order-ui";

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useResource<Order>(`/api/orders/${id}`);
  const [version, setVersion] = useState(0);

  // Pull-to-refresh also resets the form to what the server has.
  const refresh = async () => {
    await order.refresh();
    setVersion((v) => v + 1);
  };

  return (
    <Screen refreshing={order.refreshing} onRefresh={refresh}>
      <LoadState data={order.data} error={order.error} />
      {order.data ? (
        <OrderEditor key={version} order={order.data} onSaved={order.setData} />
      ) : null}
    </Screen>
  );
}
