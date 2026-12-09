import { focusManager, QueryClient, useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { AppState, Platform } from "react-native";
import { api } from "./api";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

// Refetch stale data when the app comes back to the foreground.
AppState.addEventListener("change", (state) => {
  if (Platform.OS !== "web") focusManager.setFocused(state === "active");
});

/** GET an /api/m endpoint, keyed by its path. */
export function useApi<T>(path: string | null, opts: { refetchInterval?: number } = {}) {
  const q = useQuery({
    queryKey: [path],
    queryFn: () => api<T>(path!),
    enabled: !!path,
    refetchInterval: opts.refetchInterval,
  });
  // Pull-to-refresh spinner only for user-initiated refreshes.
  const [pulling, setPulling] = useState(false);
  const { refetch } = q;
  const refresh = useCallback(async () => {
    setPulling(true);
    await refetch().catch(() => {});
    setPulling(false);
  }, [refetch]);
  return { ...q, refresh, pulling };
}

/** Marks cached data stale so screens reload it (after a change). */
export const invalidate = (...prefixes: string[]) =>
  queryClient.invalidateQueries({
    predicate: (q) => typeof q.queryKey[0] === "string" && prefixes.some((p) => (q.queryKey[0] as string).startsWith(p)),
  });
