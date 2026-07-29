import { api } from "@/lib/api";
import type { ActionResult } from "@/types/common";
import type { ProcessDetail, ProcessListResponse } from "@/types/process";

export const processService = {
  list: () => api.get<ProcessListResponse>("/api/processes"),
  detail: (pid: number) => api.get<ProcessDetail>(`/api/processes/${pid}`),
  stop: (pid: number) => api.post<ActionResult>(`/api/processes/${pid}/stop`),
  forceStop: (pid: number) =>
    api.post<ActionResult>(`/api/processes/${pid}/force-stop`),
};
