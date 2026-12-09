import { useAuth, useClerk } from "@clerk/expo";
import { router } from "expo-router";
import { Button } from "@/components/button";
import { Screen } from "@/components/screen";
import { Heading, Muted } from "@/components/text";
import { useMe } from "@/hooks/use-me";
import { homeRoutes } from "@/utils/roles";

export default function Home() {
  const { isSignedIn } = useAuth(); const { signOut } = useClerk(); const { me, error } = useMe();
  if (!isSignedIn) return <Screen><Heading>Welcome to taskforce</Heading><Muted>Sign in with your configured Clerk flow, then reopen the app to continue.</Muted></Screen>;
  return <Screen><Heading>taskforce</Heading>{error ? <Muted>{error}</Muted> : null}{me ? <><Muted>Signed in as {me.name ?? me.email ?? "member"} ({me.role})</Muted><Button title={me.role === "customer" ? "My orders" : me.role === "taskforce" ? "Open queue" : "Open admin"} onPress={() => router.navigate(homeRoutes[me.role])} />{me.role === "customer" ? <Button title="Place an order" variant="secondary" onPress={() => router.navigate("/orders/new")} /> : null}</> : <Muted>Loading your account…</Muted>}<Button title="Sign out" variant="secondary" onPress={() => { void signOut(); }} /></Screen>;
}
