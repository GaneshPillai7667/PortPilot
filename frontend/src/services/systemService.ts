import { api } from "@/lib/api";
import type {
  HostInfo,
  NetworkInterface,
  PrivilegeStatus,
  SummaryCounts,
} from "@/types/system";

export const systemService = {
  health: () => api.get<{ status: string }>("/api/health"),
  host: () => api.get<HostInfo>("/api/system/host"),
  interfaces: () => api.get<NetworkInterface[]>("/api/system/interfaces"),
  privilege: () => api.get<PrivilegeStatus>("/api/system/privilege"),
  summary: () => api.get<SummaryCounts>("/api/system/summary"),
};
