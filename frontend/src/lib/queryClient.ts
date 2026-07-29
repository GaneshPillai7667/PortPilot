import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 2000,
    },
  },
});

export const QUERY_KEYS = {
  health: ["health"] as const,
  hostInfo: ["system", "host"] as const,
  interfaces: ["system", "interfaces"] as const,
  privilege: ["system", "privilege"] as const,
  summary: ["system", "summary"] as const,
  processes: ["processes"] as const,
  processDetail: (pid: number) => ["processes", pid] as const,
};
