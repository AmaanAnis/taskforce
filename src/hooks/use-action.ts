import { useCallback, useRef, useState } from "react";

export function useAction<A extends unknown[]>(
  fn: (...args: A) => Promise<void>,
) {
  const [pending, setPending] = useState(false);
  const running = useRef(false);

  const run = useCallback(
    async (...args: A) => {
      if (running.current) return;
      running.current = true;
      setPending(true);
      try {
        await fn(...args);
      } finally {
        running.current = false;
        setPending(false);
      }
    },
    [fn],
  );

  return { run, pending };
}
