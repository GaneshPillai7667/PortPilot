import { useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import {
  AlertCircle,
  Check,
  Copy,
  History as HistoryIcon,
  Info,
  RefreshCw,
  Square,
  XOctagon,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmActionDialog, type ConfirmActionType } from "./ConfirmActionDialog";
import { useProcessDetail } from "@/hooks/useProcessDetail";
import { useStopProcess, useForceStopProcess } from "@/hooks/useProcessActions";
import { useSystemSummary } from "@/hooks/useSystemSummary";
import { useRollingMetric } from "@/hooks/useRollingMetric";
import { killCommands } from "@/lib/commands";
import {
  formatCmdline,
  formatDateTime,
  formatMemoryMb,
  formatPercent,
  formatRelativeTime,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { ProcessPortRow } from "@/types/process";

interface ProcessDetailDrawerProps {
  pid: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CopyableCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-2.5">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-xs scrollbar-thin">
        {command}
      </code>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="h-7 w-7 shrink-0"
        aria-label={`Copy command: ${command}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          } catch {
            // ignore
          }
        }}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
      </Button>
    </div>
  );
}

export function ProcessDetailDrawer({ pid, open, onOpenChange }: ProcessDetailDrawerProps) {
  const { data: detail, isLoading, isError, refetch } = useProcessDetail(pid);
  const { data: summary } = useSystemSummary();
  const stopMutation = useStopProcess();
  const forceStopMutation = useForceStopProcess();
  const [confirmType, setConfirmType] = useState<ConfirmActionType | null>(null);

  const cpuSamples = useRollingMetric(detail?.cpu_percent);
  const memSamples = useRollingMetric(detail?.memory_mb);

  const historyActions = (summary?.recent_actions ?? []).filter(
    (a) => a.target === `pid:${pid}`,
  );

  const asRow: ProcessPortRow | null =
    detail && pid !== null
      ? {
          id: `pid:${pid}`,
          status: "unknown",
          host: "-",
          ip_address: "-",
          port: detail.listening_ports[0] ?? null,
          protocol: "tcp",
          service: detail.name,
          version: null,
          process_name: detail.name,
          pid: detail.pid,
          user: detail.user,
          state: detail.status,
          cpu_percent: detail.cpu_percent,
          memory_mb: detail.memory_mb,
          last_checked: Date.now() / 1000,
        }
      : null;

  const runAction = async () => {
    if (!confirmType || pid === null) return;
    const mutation = confirmType === "stop" ? stopMutation : forceStopMutation;
    await mutation.mutateAsync(pid);
    setConfirmType(null);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full overflow-y-auto scrollbar-thin sm:max-w-lg">
          {isLoading && (
            <div className="space-y-3 pt-8">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-32 w-full" />
            </div>
          )}

          {isError && !isLoading && (
            <div className="pt-8">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Couldn&apos;t load process details</AlertTitle>
                <AlertDescription className="mt-1 flex flex-col gap-2">
                  <span>This process may have exited, or PID {pid} was not found.</span>
                  <Button size="sm" variant="outline" className="w-fit gap-2" onClick={() => refetch()}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          )}

          {detail && !isLoading && (
            <>
              <SheetHeader className="pr-8 text-left">
                <SheetTitle className="flex items-center gap-2">
                  {detail.name}
                  <Badge variant="secondary" className="font-mono text-xs font-normal">
                    PID {detail.pid}
                  </Badge>
                </SheetTitle>
                <SheetDescription>{detail.exe ?? "No executable path reported"}</SheetDescription>
              </SheetHeader>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  disabled={!detail.can_stop}
                  onClick={() => setConfirmType("stop")}
                >
                  <Square className="h-3.5 w-3.5" />
                  Stop
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-destructive hover:text-destructive"
                  disabled={!detail.can_stop}
                  onClick={() => setConfirmType("force-stop")}
                >
                  <XOctagon className="h-3.5 w-3.5" />
                  Force Stop
                </Button>
                {!detail.can_stop && detail.cannot_stop_reason && (
                  <span className="text-xs text-muted-foreground">
                    {detail.cannot_stop_reason}
                  </span>
                )}
              </div>

              <Tabs defaultValue="overview" className="mt-5">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
                  <TabsTrigger value="connections" className="text-xs">Connections</TabsTrigger>
                  <TabsTrigger value="resources" className="text-xs">Resources</TabsTrigger>
                  <TabsTrigger value="commands" className="text-xs">Commands</TabsTrigger>
                  <TabsTrigger value="history" className="text-xs">History</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-3">
                  <DetailRow label="Name" value={detail.name} />
                  <DetailRow label="PID" value={detail.pid} />
                  <DetailRow label="Executable path" value={detail.exe ?? "-"} mono />
                  <DetailRow label="Command line" value={formatCmdline(detail.cmdline)} mono multiline />
                  <DetailRow label="Owner / user" value={detail.user ?? "-"} />
                  <DetailRow
                    label="Parent process"
                    value={
                      detail.parent_pid
                        ? `${detail.parent_name ?? "Unknown"} (PID ${detail.parent_pid})`
                        : "-"
                    }
                  />
                  <DetailRow label="Start time" value={formatDateTime(detail.start_time)} />
                  <DetailRow label="Status" value={detail.status} />
                  <DetailRow label="CPU usage" value={formatPercent(detail.cpu_percent)} />
                  <DetailRow label="Memory usage" value={formatMemoryMb(detail.memory_mb)} />
                  <DetailRow
                    label="Listening ports"
                    value={detail.listening_ports.length > 0 ? detail.listening_ports.join(", ") : "-"}
                  />
                </TabsContent>

                <TabsContent value="connections">
                  {detail.connections.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No active connections reported for this process.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Local</TableHead>
                            <TableHead>Remote</TableHead>
                            <TableHead>Proto</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {detail.connections.map((conn, i) => (
                            <TableRow key={i}>
                              <TableCell className="font-mono text-xs">
                                {conn.local_address}
                                {conn.local_port ? `:${conn.local_port}` : ""}
                              </TableCell>
                              <TableCell className="font-mono text-xs">
                                {conn.remote_address
                                  ? `${conn.remote_address}${conn.remote_port ? `:${conn.remote_port}` : ""}`
                                  : "-"}
                              </TableCell>
                              <TableCell className="text-xs uppercase">{conn.protocol}</TableCell>
                              <TableCell className="text-xs">{conn.status}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="resources" className="space-y-4">
                  <ResourceChart
                    label="CPU usage"
                    unit="%"
                    samples={cpuSamples}
                    current={detail.cpu_percent}
                  />
                  <ResourceChart
                    label="Memory usage"
                    unit="MB"
                    samples={memSamples}
                    current={detail.memory_mb}
                  />
                  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Charts build up from samples collected while this drawer stays
                    open and PortPilot keeps polling.
                  </p>
                </TabsContent>

                <TabsContent value="commands" className="space-y-4">
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                      Windows — stop
                    </p>
                    <CopyableCommand command={killCommands(detail.pid, false)[0].commands[0]} />
                  </div>
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                      Windows — force stop
                    </p>
                    <CopyableCommand command={killCommands(detail.pid, true)[0].commands[0]} />
                  </div>
                  <Separator />
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                      Linux / macOS — stop
                    </p>
                    <CopyableCommand command={killCommands(detail.pid, false)[1].commands[0]} />
                  </div>
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                      Linux / macOS — force stop
                    </p>
                    <CopyableCommand command={killCommands(detail.pid, true)[1].commands[0]} />
                  </div>
                </TabsContent>

                <TabsContent value="history">
                  {historyActions.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                      <HistoryIcon className="h-6 w-6 text-muted-foreground" />
                      <p className="text-sm font-medium">No actions recorded for this process</p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-border">
                      {historyActions.map((action) => (
                        <li key={action.id} className="py-2.5 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium">{action.action}</span>
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-medium",
                                action.success
                                  ? "bg-success/10 text-success"
                                  : "bg-destructive/10 text-destructive",
                              )}
                            >
                              {action.success ? "Success" : "Failed"}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">{action.message}</p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {formatRelativeTime(action.timestamp)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>

      {confirmType && asRow && (
        <ConfirmActionDialog
          open={Boolean(confirmType)}
          onOpenChange={(o) => !o && setConfirmType(null)}
          actionType={confirmType}
          rows={[asRow]}
          requiresAdmin={false}
          isPending={stopMutation.isPending || forceStopMutation.isPending}
          onConfirm={runAction}
        />
      )}
    </>
  );
}

function DetailRow({
  label,
  value,
  mono,
  multiline,
}: {
  label: string;
  value: string | number;
  mono?: boolean;
  multiline?: boolean;
}) {
  return (
    <div className={multiline ? "space-y-1" : "flex items-start justify-between gap-3 text-sm"}>
      <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          multiline ? "block text-xs" : "min-w-0 truncate text-right text-xs font-medium",
          mono && "font-mono",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function ResourceChart({
  label,
  unit,
  samples,
  current,
}: {
  label: string;
  unit: string;
  samples: { t: number; v: number }[];
  current: number | null | undefined;
}) {
  return (
    <div className="rounded-lg border border-border p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold tabular-nums">
          {current !== null && current !== undefined ? `${current.toFixed(1)}${unit}` : "-"}
        </p>
      </div>
      <div className="h-20 w-full">
        {samples.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={samples} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
              <defs>
                <linearGradient id={`resource-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <RechartsTooltip
                formatter={(value) => [`${Number(value).toFixed(1)}${unit}`, label]}
                labelFormatter={() => ""}
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 8,
                  border: "1px solid hsl(var(--border))",
                  background: "hsl(var(--popover))",
                  color: "hsl(var(--popover-foreground))",
                }}
              />
              <Area
                type="monotone"
                dataKey="v"
                stroke="hsl(var(--primary))"
                strokeWidth={1.5}
                fill={`url(#resource-${label})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            Collecting samples…
          </div>
        )}
      </div>
    </div>
  );
}
