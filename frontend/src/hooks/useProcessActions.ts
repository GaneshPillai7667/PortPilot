import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { QUERY_KEYS } from "@/lib/queryClient";
import { processService } from "@/services/processService";
import type { ActionResult } from "@/types/common";

function useProcessAction(action: (pid: number) => Promise<ActionResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (pid: number) => action(pid),
    onSuccess: (result) => {
      if (result.success) {
        toast.success(result.message || "Action completed successfully.");
      } else {
        toast.error(result.message || "Action failed.");
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.processes });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.summary });
      if (result.pid) {
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.processDetail(result.pid),
        });
      }
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Action failed.";
      toast.error(message);
    },
  });
}

export function useStopProcess() {
  return useProcessAction(processService.stop);
}

export function useForceStopProcess() {
  return useProcessAction(processService.forceStop);
}
