import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/lib/queryClient";
import { POLL_INTERVAL_MS } from "@/lib/constants";
import { systemService } from "@/services/systemService";

export function useNetworkInterfaces() {
  return useQuery({
    queryKey: QUERY_KEYS.interfaces,
    queryFn: systemService.interfaces,
    refetchInterval: POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
}
