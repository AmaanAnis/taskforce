import { useAuth, useClerk } from "@clerk/expo";
import { router } from "expo-router";
import { Button } from "@/components/button";
import { Screen } from "@/components/screen";
import { Heading, Muted } from "@/components/text";
import { useMe } from "@/hooks/use-me";
import { homeRoutes } from "@/utils/roles";
import { Welcome } from "@/components/welcome";

export default function Home() {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const { me, error } = useMe();
  if (!isLoaded) return null;
  if (!isSignedIn) return <Welcome />;
  return (
    <Screen>
      <Heading>taskforce</Heading>
      {error ? <Muted>{error}</Muted> : null}
      {me ? (
        <>
          <Muted>
            Signed in as {me.name ?? me.email ?? "member"} ({me.role})
          </Muted>
          <Button
            title={
              me.role === "customer"
                ? "My orders"
                : me.role === "taskforce"
                  ? "Open queue"
                  : "Open admin"
            }
            onPress={() => router.navigate(homeRoutes[me.role])}
          />
          {me.role === "customer" ? (
            <Button
              title="Place an order"
              variant="secondary"
              onPress={() => router.navigate("/orders/new")}
            />
          ) : null}
        </>
      ) : (
        <Muted>Loading your account…</Muted>
      )}
      <Button
        title="Sign out"
        variant="secondary"
        onPress={() => {
          void signOut();
        }}
      />
    </Screen>
  );
}
