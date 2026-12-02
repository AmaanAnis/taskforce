import { useCallback, useState } from "react";
import type { ApiResult } from "@/hooks/use-api";

export function useForm<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const set = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setNotice(null);
  }, []);

  const begin = useCallback(() => {
    setErrors({});
    setFormError(null);
    setNotice(null);
  }, []);

  const fail = useCallback((result: ApiResult, fallback: string) => {
    setErrors(result.body?.fields ?? {});
    setFormError(result.body?.error ?? `${fallback} (${result.status})`);
  }, []);

  return { values, errors, formError, notice, set, begin, fail, setNotice };
}
