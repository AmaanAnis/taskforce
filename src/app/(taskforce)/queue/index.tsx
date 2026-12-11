import { router } from "expo-router";
import { Button } from "@/components/button";
import { LoadState } from "@/components/load-state";
import { OrderCard } from "@/components/order-card";
import { Screen } from "@/components/screen";
import { Heading, Muted } from "@/components/text";
import { useMe } from "@/hooks/use-me";
import { useResource } from "@/hooks/use-resource";
import type { OrderSummary } from "@/utils/order-ui";

export default function Queue() {
  const { me } = useMe();
  const available = useResource<OrderSummary[]>("/api/taskforce/orders");
  const mine = useResource<OrderSummary[]>("/api/taskforce/orders?scope=mine");
  const open = (id: string) =>
    router.navigate({ pathname: "/taskforce/queue/[id]", params: { id } });
  return (
    <Screen
      refreshing={available.refreshing || mine.refreshing}
      onRefresh={async () => {
        await Promise.all([available.refresh(), mine.refresh()]);
      }}
    >
      <Heading>Taskforce queue</Heading>
      <Muted>
        {me?.taskforce
          ? `Taskforce: ${me.taskforce.name}`
          : "No active taskforce is linked to your account."}
      </Muted>
      <Heading style={{ fontSize: 20 }}>Available</Heading>
      <LoadState data={available.data} error={available.error} />
      {available.data?.length === 0 ? (
        <Muted>No available orders.</Muted>
      ) : null}
      {available.data?.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          onPress={() => open(order.id)}
        />
      ))}
      <Heading style={{ fontSize: 20 }}>My orders</Heading>
      <LoadState data={mine.data} error={mine.error} />
      {mine.data?.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          onPress={() => open(order.id)}
        />
      ))}
      <Button
        title="Refresh"
        variant="secondary"
        onPress={() => {
          void available.refresh();
          void mine.refresh();
        }}
      />
    </Screen>
  );
}
