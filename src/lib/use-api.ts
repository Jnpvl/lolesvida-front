"use client";

import { useCallback, useEffect, useState } from "react";
import { friendlyApiError, getJson, type FriendlyError } from "./api";

type State<T> = { data: T | null; error: FriendlyError | null; loading: boolean };

/** Loads a route handler and reloads whenever the query changes. */
export function useApi<T>(path: string, params: Record<string, string>) {
  const query = new URLSearchParams(params).toString();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State<T>>({
    data: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, error: null, loading: true });
    getJson<T>(path, Object.fromEntries(new URLSearchParams(query)), controller.signal)
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ data: null, error: friendlyApiError(err), loading: false });
      });
    return () => controller.abort();
  }, [path, query, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
