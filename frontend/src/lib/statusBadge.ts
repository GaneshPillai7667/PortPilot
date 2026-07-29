import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  CircleSlash,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";
import type { RowStatus } from "@/types/process";

export type BadgeTone = "success" | "info" | "warning" | "destructive" | "muted";

export interface StatusMeta {
  label: string;
  tone: BadgeTone;
  icon: LucideIcon;
}

const STATUS_META: Record<RowStatus, StatusMeta> = {
  listening: { label: "Listening", tone: "success", icon: CheckCircle2 },
  established: { label: "Established", tone: "info", icon: CheckCircle2 },
  unknown: { label: "Unknown", tone: "warning", icon: AlertTriangle },
  closed: { label: "Closed", tone: "destructive", icon: CircleSlash },
  blocked: { label: "Blocked", tone: "destructive", icon: Ban },
};

export function getStatusMeta(status: string): StatusMeta {
  return (
    STATUS_META[status as RowStatus] ?? {
      label: status ? status[0].toUpperCase() + status.slice(1) : "Unavailable",
      tone: "muted",
      icon: HelpCircle,
    }
  );
}

export const TONE_CLASSNAMES: Record<BadgeTone, string> = {
  success:
    "bg-success/10 text-success border-success/30 dark:bg-success/15 dark:text-success",
  info: "bg-info/10 text-info border-info/30 dark:bg-info/15 dark:text-info",
  warning:
    "bg-warning/10 text-warning border-warning/30 dark:bg-warning/15 dark:text-warning",
  destructive:
    "bg-destructive/10 text-destructive border-destructive/30 dark:bg-destructive/15 dark:text-destructive",
  muted: "bg-muted text-muted-foreground border-border",
};
