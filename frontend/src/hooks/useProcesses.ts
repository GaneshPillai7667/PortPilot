import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/lib/queryClient";
import { POLL_INTERVAL_MS } from "@/lib/constants";
import { processService } from "@/services/processService";

export function useProcesses() {
  return useQuery({
    queryKey: QUERY_KEYS.processes,
    queryFn: processService.list,
    refetchInterval: POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
}
