import { useAuth, useSSO } from "@clerk/expo";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Button } from "@/components/button";
import { Screen } from "@/components/screen";
import { ErrorText, Heading, Muted } from "@/components/text";

const messageFor = (error: unknown) => {
  const errors = (error as { errors?: { message?: string }[] })?.errors;
  return (
    errors?.[0]?.message ??
    "Google sign-in could not be completed. Please try again."
  );
};

export default function SignIn() {
  const { isSignedIn } = useAuth();
  const { startSSOFlow } = useSSO();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isSignedIn) return <Redirect href="/" />;

  const continueWithGoogle = async () => {
    setPending(true);
    setError(null);
    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: "oauth_google",
      });
      if (!createdSessionId || !setActive) {
        setError("Google sign-in was cancelled or not completed.");
        return;
      }
      await setActive({ session: createdSessionId });
      router.replace("/");
    } catch (caught) {
      setError(messageFor(caught));
    } finally {
      setPending(false);
    }
  };

  return (
    <Screen>
      <Heading>Welcome to taskforce</Heading>
      <Muted>
        Continue with Google to access your orders or taskforce workspace. New
        Google accounts are registered automatically.
      </Muted>
      <Button
        title="Continue with Google"
        loading={pending}
        onPress={() => {
          void continueWithGoogle();
        }}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </Screen>
  );
}
