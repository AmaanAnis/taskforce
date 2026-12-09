import { useCallback } from "react";
import { useAuth } from "@clerk/expo";

export type ApiResult = {
  ok: boolean;
  status: number;
  body: any;
};

export const errorMessage = (result: ApiResult, fallback: string) =>
  result.body?.error ?? `${fallback} (${result.status})`;

export const withBody = (method: string, body: unknown): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

export function useApi() {
  const { getToken } = useAuth();
  return useCallback(
    async (path: string, init?: RequestInit): Promise<ApiResult> => {
      try {
        const token = await getToken();
        const response = await fetch(path, {
          ...init,
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...init?.headers,
          },
        });
        const body = await response.json().catch(() => null);
        return { ok: response.ok, status: response.status, body };
      } catch {
        return {
          ok: false,
          status: 0,
          body: { error: "Could not reach the server. Check your connection." },
        };
      }
    },
    [getToken],
  );
}
