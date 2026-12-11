import { router } from "expo-router";
import { Button } from "@/components/button";
import { LoadState } from "@/components/load-state";
import { OrderCard } from "@/components/order-card";
import { Screen } from "@/components/screen";
import { Heading, Muted } from "@/components/text";
import { useResource } from "@/hooks/use-resource";
import type { OrderSummary } from "@/utils/order-ui";

export default function AdminHome() {
  const orders = useResource<OrderSummary[]>("/api/admin/orders");
  return (
    <Screen refreshing={orders.refreshing} onRefresh={orders.refresh}>
      <Heading>Operations</Heading>
      <Button
        title="Manage taskforces"
        variant="secondary"
        onPress={() => router.navigate("/admin/taskforces")}
      />
      <Button
        title="Manage users"
        variant="secondary"
        onPress={() => router.navigate("/admin/users")}
      />
      <LoadState data={orders.data} error={orders.error} />
      {orders.data?.length === 0 ? <Muted>No orders yet.</Muted> : null}
      {orders.data?.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          onPress={() =>
            router.navigate({
              pathname: "/admin/orders/[id]",
              params: { id: order.id },
            })
          }
        />
      ))}
    </Screen>
  );
}
