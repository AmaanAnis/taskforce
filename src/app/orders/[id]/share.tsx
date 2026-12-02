import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams } from "expo-router";
import { Button } from "@/components/button";
import { Screen } from "@/components/screen";
import { Body, ErrorText, Heading, Muted } from "@/components/text";
import { useLocationSharing } from "@/hooks/use-location-sharing";

export default function ShareLocation() {
  useKeepAwake();
  const { id } = useLocalSearchParams<{ id: string }>();
  const share = useLocationSharing(id);

  return (
    <Screen>
      <Heading>
        {share.sharing
          ? "You are sharing your location"
          : "Share your location"}
      </Heading>
      <Body>
        Keep this screen open while you travel for this order. Sharing pauses if
        you leave the app, and stops when you tap Stop or the order is closed.
      </Body>
      {share.lastSent ? (
        <Muted>Last sent {share.lastSent.toLocaleTimeString()}</Muted>
      ) : null}
      {share.error ? <ErrorText>{share.error}</ErrorText> : null}
      <Button
        title={share.sharing ? "Stop sharing" : "Start sharing"}
        variant={share.sharing ? "danger" : "primary"}
        onPress={share.sharing ? share.stop : share.start}
      />
    </Screen>
  );
}
