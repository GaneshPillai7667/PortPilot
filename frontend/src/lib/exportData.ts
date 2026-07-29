import { COLUMN_LABELS } from "@/components/processes/ProcessTableColumns";
import type { ProcessPortRow } from "@/types/process";

const EXPORT_FIELDS: (keyof ProcessPortRow)[] = [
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
];

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRowsAsCsv(rows: ProcessPortRow[], filenamePrefix = "portpilot-processes") {
  const header = EXPORT_FIELDS.map((field) => COLUMN_LABELS[field] ?? field).join(",");
  const lines = rows.map((row) =>
    EXPORT_FIELDS.map((field) => csvEscape(row[field])).join(","),
  );
  const csv = [header, ...lines].join("\n");
  triggerDownload(csv, `${filenamePrefix}-${Date.now()}.csv`, "text/csv;charset=utf-8;");
}

export function exportRowsAsJson(rows: ProcessPortRow[], filenamePrefix = "portpilot-processes") {
  const json = JSON.stringify(rows, null, 2);
  triggerDownload(json, `${filenamePrefix}-${Date.now()}.json`, "application/json");
}
