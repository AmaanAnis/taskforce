import { router } from "expo-router";
import { Button } from "@/components/button";
import { LoadState } from "@/components/load-state";
import { OrderCard } from "@/components/order-card";
import { Screen } from "@/components/screen";
import { Muted } from "@/components/text";
import { useResource } from "@/hooks/use-resource";
import type { OrderSummary } from "@/utils/order-ui";

export default function Orders() {
  const orders = useResource<OrderSummary[]>("/api/orders");

  return (
    <Screen refreshing={orders.refreshing} onRefresh={orders.refresh}>
      <Button
        title="New order"
        onPress={() => router.navigate("/orders/new")}
      />
      <LoadState data={orders.data} error={orders.error} />
      {orders.data?.length === 0 ? <Muted>No orders yet.</Muted> : null}
      {orders.data?.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          onPress={() =>
            router.navigate({
              pathname: "/orders/[id]",
              params: { id: order.id },
            })
          }
        />
      ))}
    </Screen>
  );
}
