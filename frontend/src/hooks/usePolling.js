import { useEffect, useRef } from 'react';

export function usePolling(callback, intervalMs, dependencies = []) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!cancelled) {
        await callbackRef.current();
      }
    }

    run();

    if (!intervalMs) {
      return () => {
        cancelled = true;
      };
    }

    const intervalId = window.setInterval(run, intervalMs);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [intervalMs, ...dependencies]);
}
