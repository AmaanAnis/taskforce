import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { LoadState } from "@/components/load-state";
import { Body } from "@/components/text";
import { useResource } from "@/hooks/use-resource";
import { colors } from "@/utils/theme";

type Live =
  | { sharing: false }
  | { sharing: true; latitude: number; longitude: number; updatedAt: string };

const PAKISTAN = {
  latitude: 30.3753,
  longitude: 69.3451,
  latitudeDelta: 12,
  longitudeDelta: 12,
};

export default function TrackOrder() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const live = useResource<Live>(`/api/orders/${id}/location`, {
    pollMs: 5000,
  });
  const map = useRef<MapView>(null);
  const firstFix = useRef(true);

  const position = live.data && live.data.sharing ? live.data : null;
  const latitude = position?.latitude;
  const longitude = position?.longitude;

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) return;
    const target = { latitude, longitude };
    if (firstFix.current) {
      map.current?.animateToRegion(
        { ...target, latitudeDelta: 0.01, longitudeDelta: 0.01 },
        800,
      );
      firstFix.current = false;
    } else {
      map.current?.animateCamera({ center: target }, { duration: 800 });
    }
  }, [latitude, longitude]);

  return (
    <View style={styles.screen}>
      <MapView ref={map} style={styles.map} initialRegion={PAKISTAN}>
        {position ? (
          <Marker
            coordinate={{
              latitude: position.latitude,
              longitude: position.longitude,
            }}
            title="Your driver"
          />
        ) : null}
      </MapView>

      <View style={styles.card}>
        <LoadState data={live.data} error={live.error} />
        {live.data && !live.data.sharing ? (
          <Body>
            The driver is not sharing a location right now. This map updates by
            itself once they start.
          </Body>
        ) : null}
        {position ? (
          <Body>
            Live location. Last update{" "}
            {new Date(position.updatedAt).toLocaleTimeString()}.
          </Body>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  map: { flex: 1 },
  card: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
});
