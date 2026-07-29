import type { RecentAction, SecurityWarning } from "./common";

export type AddressFamily = "IPv4" | "IPv6" | "MAC";

export interface InterfaceAddress {
  family: AddressFamily | string;
  address: string;
  netmask: string | null;
  broadcast: string | null;
}

export interface NetworkInterface {
  name: string;
  is_up: boolean;
  speed_mbps: number | null;
  addresses: InterfaceAddress[];
}

export interface HostInfo {
  hostname: string;
  platform: string;
  platform_version: string;
  architecture: string;
  boot_time: number;
  uptime_seconds: number;
  default_gateway: string | null;
}

export interface PrivilegeStatus {
  is_elevated: boolean;
  platform: string;
  message: string;
}

export interface SummaryCounts {
  listening_ports: number;
  running_processes: number;
  established_connections: number;
  detected_hosts: number;
  managed_agents: number;
  blocked_ports: number;
  security_warnings: SecurityWarning[];
  recent_actions: RecentAction[];
  generated_at: number;
  limited_privilege: boolean;
}
