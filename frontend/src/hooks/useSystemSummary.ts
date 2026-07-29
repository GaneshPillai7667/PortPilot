import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/lib/queryClient";
import { POLL_INTERVAL_MS } from "@/lib/constants";
import { systemService } from "@/services/systemService";

export function useSystemSummary() {
  return useQuery({
    queryKey: QUERY_KEYS.summary,
    queryFn: systemService.summary,
    refetchInterval: POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
}

export function useHostInfo() {
  return useQuery({
    queryKey: QUERY_KEYS.hostInfo,
    queryFn: systemService.host,
    refetchInterval: POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
}

export function usePrivilegeStatus() {
  return useQuery({
    queryKey: QUERY_KEYS.privilege,
    queryFn: systemService.privilege,
    staleTime: 60_000,
  });
}

export function useHealth() {
  return useQuery({
    queryKey: QUERY_KEYS.health,
    queryFn: systemService.health,
    refetchInterval: POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
    retry: 0,
  });
}
