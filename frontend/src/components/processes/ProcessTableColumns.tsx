import type { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusBadge } from "./StatusBadge";
import { ProcessRowActions, type ProcessRowActionHandlers } from "./ProcessRowActions";
import { formatMemoryMb, formatPercent, formatRelativeTime } from "@/lib/formatters";
import type { ProcessPortRow } from "@/types/process";

/** Human labels for every column, keyed by column id — used by the column
 * visibility / reorder menu and CSV/JSON export headers. */
export const COLUMN_LABELS: Record<string, string> = {
  select: "Select",
  status: "Status",
  host: "Host",
  ip_address: "IP Address",
  port: "Port",
  protocol: "Protocol",
  service: "Service",
  version: "Version",
  process_name: "Process",
  pid: "PID",
  user: "User",
  state: "State",
  cpu_percent: "CPU",
  memory_mb: "Memory",
  last_checked: "Last Checked",
  actions: "Actions",
};

/** Columns that always stay pinned at the far edges and cannot be hidden,
 * reordered, or exported as data fields. */
export const PINNED_COLUMN_IDS = ["select", "actions"];

export const DEFAULT_COLUMN_ORDER = [
  "select",
  "status",
  "host",
  "ip_address",
  "port",
  "protocol",
  "service",
  "version",
  "process_name",
  "pid",
  "user",
  "state",
  "cpu_percent",
  "memory_mb",
  "last_checked",
  "actions",
];

export function buildProcessColumns(
  handlers: ProcessRowActionHandlers,
): ColumnDef<ProcessPortRow>[] {
  return [
    {
      id: "select",
      size: 40,
      minSize: 40,
      maxSize: 40,
      enableResizing: false,
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all rows"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={`Select row ${row.original.id}`}
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    {
      id: "status",
      accessorKey: "status",
      size: 130,
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "host",
      accessorKey: "host",
      size: 150,
      header: "Host",
      cell: ({ row }) => (
        <span className="truncate">{row.original.host || "-"}</span>
      ),
    },
    {
      id: "ip_address",
      accessorKey: "ip_address",
      size: 140,
      header: "IP Address",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.ip_address || "-"}</span>
      ),
    },
    {
      id: "port",
      accessorKey: "port",
      size: 90,
      header: "Port",
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.port ?? "-"}</span>
      ),
    },
    {
      id: "protocol",
      accessorKey: "protocol",
      size: 90,
      header: "Protocol",
      cell: ({ row }) => (
        <span className="uppercase text-xs font-medium text-muted-foreground">
          {row.original.protocol}
        </span>
      ),
    },
    {
      id: "service",
      accessorKey: "service",
      size: 130,
      header: "Service",
      cell: ({ row }) => row.original.service || "-",
    },
    {
      id: "version",
      accessorKey: "version",
      size: 110,
      header: "Version",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.version ?? "-"}
        </span>
      ),
    },
    {
      id: "process_name",
      accessorKey: "process_name",
      size: 150,
      header: "Process",
      cell: ({ row }) => row.original.process_name ?? "-",
    },
    {
      id: "pid",
      accessorKey: "pid",
      size: 80,
      header: "PID",
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.pid ?? "-"}</span>
      ),
    },
    {
      id: "user",
      accessorKey: "user",
      size: 120,
      header: "User",
      cell: ({ row }) => (
        <span className="truncate">{row.original.user ?? "-"}</span>
      ),
    },
    {
      id: "state",
      accessorKey: "state",
      size: 110,
      header: "State",
      cell: ({ row }) => row.original.state || "-",
    },
    {
      id: "cpu_percent",
      accessorKey: "cpu_percent",
      size: 90,
      header: "CPU",
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatPercent(row.original.cpu_percent)}
        </span>
      ),
    },
    {
      id: "memory_mb",
      accessorKey: "memory_mb",
      size: 100,
      header: "Memory",
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatMemoryMb(row.original.memory_mb)}
        </span>
      ),
    },
    {
      id: "last_checked",
      accessorKey: "last_checked",
      size: 120,
      header: "Last Checked",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {formatRelativeTime(row.original.last_checked)}
        </span>
      ),
    },
    {
      id: "actions",
      size: 140,
      minSize: 140,
      maxSize: 140,
      enableResizing: false,
      enableSorting: false,
      enableHiding: false,
      header: "Actions",
      cell: ({ row }) => (
        <ProcessRowActions row={row.original} handlers={handlers} />
      ),
    },
  ];
}
