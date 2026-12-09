import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { useApi } from "@/hooks/use-api";
import type { Role } from "@/utils/roles";

export type Me = {
  id: string;
  email: string | null;
  name: string | null;
  role: Role;
  taskforce: { id: string; name: string } | null;
};

export function useMe() {
  const api = useApi();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    const result = await api("/api/me", { method: "POST" });
    if (result.ok) {
      setMe(result.body as Me);
      setError(null);
      return result.body as Me;
    }
    setMe(null);
    setError(result.body?.error ?? "Could not load your account.");
    return null;
  }, [api]);
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );
  return { me, error, refresh };
}
