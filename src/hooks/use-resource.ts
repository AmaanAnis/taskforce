import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { errorMessage, useApi } from "@/hooks/use-api";

export function useResource<T>(
  path: string,
  { pollMs }: { pollMs?: number } = {},
) {
  const api = useApi();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const result = await api(path);
    if (!result.ok) {
      setError(errorMessage(result, "Could not load"));
      return null;
    }
    setData(result.body as T);
    setError(null);
    return result.body as T;
  }, [api, path]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let timer: ReturnType<typeof setTimeout> | undefined;

      const tick = async () => {
        await load();
        if (active && pollMs) timer = setTimeout(tick, pollMs);
      };
      tick();

      return () => {
        active = false;
        if (timer) clearTimeout(timer);
      };
    }, [load, pollMs]),
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const fresh = await load();
    setRefreshing(false);
    return fresh;
  }, [load]);

  return { data, error, refreshing, refresh, setData };
}
