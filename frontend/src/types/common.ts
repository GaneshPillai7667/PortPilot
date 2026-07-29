export interface ActionResult {
  success: boolean;
  message: string;
  pid: number | null;
}

export type Severity = "warning" | "critical";

export interface SecurityWarning {
  id: string;
  severity: Severity;
  title: string;
  detail: string;
}

export interface RecentAction {
  id: string;
  action: string;
  target: string;
  success: boolean;
  message: string;
  timestamp: number;
}
