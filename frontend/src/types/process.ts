export type Protocol = "tcp" | "udp";

export type RowStatus =
  | "listening"
  | "established"
  | "closed"
  | "blocked"
  | "unknown";

export interface ProcessPortRow {
  id: string;
  status: RowStatus;
  host: string;
  ip_address: string;
  port: number | null;
  protocol: Protocol;
  service: string;
  version: string | null;
  process_name: string | null;
  pid: number | null;
  user: string | null;
  state: string;
  cpu_percent: number | null;
  memory_mb: number | null;
  last_checked: number;
}

export interface ProcessListResponse {
  rows: ProcessPortRow[];
  total: number;
  limited_privilege: boolean;
  generated_at: number;
}

export interface ProcessConnection {
  local_address: string;
  local_port: number | null;
  remote_address: string | null;
  remote_port: number | null;
  protocol: Protocol;
  status: string;
}

export interface ProcessDetail {
  pid: number;
  name: string;
  exe: string | null;
  cmdline: string[];
  user: string | null;
  parent_pid: number | null;
  parent_name: string | null;
  start_time: number;
  cpu_percent: number | null;
  memory_mb: number | null;
  listening_ports: number[];
  connections: ProcessConnection[];
  status: string;
  can_stop: boolean;
  cannot_stop_reason: string | null;
}
