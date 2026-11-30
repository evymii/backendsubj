"use client";

import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/api/client";

type Result<T> = { key: string; data?: T; error?: string };

/**
 * Loads data in the browser with one of the lib/api functions.
 * `fetcher` must be a stable (module level) function; it is called again
 * whenever `query` changes or `reload()` is called.
 */
export function useFetch<T, Q>(fetcher: (query: Q) => Promise<T>, query: Q) {
  const key = JSON.stringify(query);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let active = true;
    fetcher(JSON.parse(key) as Q).then(
      (data) => active && setResult({ key, data }),
      (error) => active && setResult({ key, error: errorMessage(error) }),
    );
    return () => {
      active = false;
    };
  }, [fetcher, key, version]);

  return {
    data: result?.data,
    error: result?.error,
    // Skeleton only when the query changed; after reload() the old rows stay visible.
    loading: result?.key !== key,
    reload: () => setVersion((v) => v + 1),
  };
}
