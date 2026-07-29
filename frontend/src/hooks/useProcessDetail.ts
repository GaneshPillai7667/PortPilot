import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/lib/queryClient";
import { POLL_INTERVAL_MS } from "@/lib/constants";
import { processService } from "@/services/processService";

export function useProcessDetail(pid: number | null) {
  return useQuery({
    queryKey: QUERY_KEYS.processDetail(pid ?? -1),
    queryFn: () => processService.detail(pid as number),
    enabled: pid !== null && Number.isFinite(pid),
    refetchInterval: POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
    retry: 0,
  });
}
