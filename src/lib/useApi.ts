"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "./api";

// Reads one API address; reloads when the address changes. `path` null waits.
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data: T | null; error: string | null }>({ path: null, data: null, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    api<T>(path)
      .then((data) => live && setState({ path, data, error: null }))
      .catch((err) => live && setState({ path, data: null, error: errorMessage(err) }));
    return () => {
      live = false;
    };
  }, [path, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  // Old data stays on screen while a new period loads, so charts don't flash.
  return { data: state.data, error: state.path === path ? state.error : null, loading: state.path !== path, reload };
}
