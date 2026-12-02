import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage, useApi, withBody } from "@/hooks/use-api";

const SEND_EVERY_MS = 5000;
const HEARTBEAT_MS = 30000;

export function useLocationSharing(orderId: string) {
  const api = useApi();
  const path = `/api/orders/${orderId}/location`;
  const [permission, requestPermission] = Location.useForegroundPermissions();
  const [sharing, setSharing] = useState(false);
  const [lastSent, setLastSent] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const subscription = useRef<Location.LocationSubscription | null>(null);
  const lastCoords = useRef<{ latitude: number; longitude: number } | null>(
    null,
  );
  const lastPost = useRef(0);
  const inFlight = useRef(false);

  const stop = useCallback(async () => {
    subscription.current?.remove();
    subscription.current = null;
    lastCoords.current = null;
    setSharing(false);
    await api(path, { method: "DELETE" });
  }, [api, path]);

  const push = useCallback(
    async (latitude: number, longitude: number) => {
      if (inFlight.current || Date.now() - lastPost.current < SEND_EVERY_MS)
        return;
      inFlight.current = true;
      lastPost.current = Date.now();
      const result = await api(path, withBody("PUT", { latitude, longitude }));
      inFlight.current = false;

      if (result.ok) {
        setLastSent(new Date());
        setError(null);
        return;
      }
      setError(errorMessage(result, "Could not send your location"));
      if (result.status === 409) await stop();
    },
    [api, path, stop],
  );

  const start = async () => {
    if (sharing || subscription.current) return;
    setError(null);

    const result = permission?.granted ? permission : await requestPermission();
    if (!result.granted) {
      setError(
        "Allow location access in your phone settings to share your position.",
      );
      return;
    }

    subscription.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 10,
        timeInterval: SEND_EVERY_MS,
      },
      (location) => {
        const { latitude, longitude } = location.coords;
        lastCoords.current = { latitude, longitude };
        push(latitude, longitude);
      },
    );
    setSharing(true);
  };

  // Standing still produces no updates, so resend the last position.
  useEffect(() => {
    if (!sharing) return;
    const timer = setInterval(() => {
      const coords = lastCoords.current;
      if (coords) push(coords.latitude, coords.longitude);
    }, HEARTBEAT_MS);
    return () => clearInterval(timer);
  }, [sharing, push]);

  // Leaving the screen stops sharing and clears the stored position.
  useEffect(() => {
    return () => {
      if (subscription.current) {
        subscription.current.remove();
        subscription.current = null;
        api(path, { method: "DELETE" });
      }
    };
  }, [api, path]);

  return { sharing, lastSent, error, start, stop };
}
