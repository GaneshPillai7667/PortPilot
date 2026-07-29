import { useState } from "react";
import { toast } from "sonner";
import {
  Ban,
  ClipboardCopy,
  Eye,
  MoreVertical,
  RefreshCw,
  ShieldOff,
  Square,
  Terminal,
  XOctagon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Inbox } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { ConfirmActionDialog, type ConfirmActionType } from "./ConfirmActionDialog";
import { CopyCommandDialog } from "@/components/commands/CopyCommandDialog";
import { useStopProcess, useForceStopProcess } from "@/hooks/useProcessActions";
import { usePrivilegeStatus } from "@/hooks/useSystemSummary";
import { blockPortCommands, killCommands, unblockPortCommands, type OsCommand } from "@/lib/commands";
import { formatDateTime, formatMemoryMb, formatPercent } from "@/lib/formatters";
import type { ProcessPortRow } from "@/types/process";

interface ProcessCardListProps {
  rows: ProcessPortRow[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onRefetch: () => void;
  onOpenDrawer: (pid: number) => void;
}

export function ProcessCardList({
  rows,
  isLoading,
  isError,
  onRetry,
  onRefetch,
  onOpenDrawer,
}: ProcessCardListProps) {
  const { data: privilege } = usePrivilegeStatus();
  const stopMutation = useStopProcess();
  const forceStopMutation = useForceStopProcess();

  const [confirmState, setConfirmState] = useState<{
    type: ConfirmActionType;
    rows: ProcessPortRow[];
  } | null>(null);
  const [copyCommandState, setCopyCommandState] = useState<{
    title: string;
    description?: string;
    commands: OsCommand[];
  } | null>(null);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Couldn&apos;t load processes</AlertTitle>
        <AlertDescription className="mt-1 flex flex-col gap-2">
          <span>The process/port list couldn&apos;t be retrieved from the API.</span>
          <Button size="sm" variant="outline" className="w-fit gap-2" onClick={onRetry}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-16 text-center">
        <Inbox className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm font-medium">No processes or ports found</p>
      </div>
    );
  }

  const copyDetails = async (row: ProcessPortRow) => {
    const text = [
      `Host: ${row.host}`,
      `IP Address: ${row.ip_address}`,
      `Port: ${row.port ?? "-"}`,
      `Protocol: ${row.protocol.toUpperCase()}`,
      `Service: ${row.service}`,
      `Process: ${row.process_name ?? "-"} ${row.pid ? `(PID ${row.pid})` : ""}`,
      `User: ${row.user ?? "-"}`,
      `State: ${row.state}`,
      `CPU: ${formatPercent(row.cpu_percent)}`,
      `Memory: ${formatMemoryMb(row.memory_mb)}`,
      `Last checked: ${formatDateTime(row.last_checked)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Row details copied to clipboard");
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  const runAction = async () => {
    if (!confirmState) return;
    const { type, rows: targetRows } = confirmState;
    const mutation = type === "stop" ? stopMutation : forceStopMutation;
    const pids = targetRows.map((r) => r.pid).filter((pid): pid is number => pid !== null);
    await Promise.allSettled(pids.map((pid) => mutation.mutateAsync(pid)));
    setConfirmState(null);
  };

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row) => (
        <Card key={row.id} className="p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {row.process_name ?? row.service}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {row.host} · {row.ip_address}
                {row.port !== null ? `:${row.port}` : ""}
              </p>
            </div>
            <StatusBadge status={row.status} />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
            <div>
              <p className="text-muted-foreground">Port</p>
              <p className="font-medium tabular-nums">{row.port ?? "-"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">PID</p>
              <p className="font-medium tabular-nums">{row.pid ?? "-"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">State</p>
              <p className="truncate font-medium">{row.state || "-"}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-9 flex-1 gap-1.5"
              onClick={() => row.pid !== null && onOpenDrawer(row.pid)}
            >
              <Eye className="h-3.5 w-3.5" />
              Inspect
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-9 flex-1 gap-1.5"
              disabled={row.pid === null}
              onClick={() => setConfirmState({ type: "stop", rows: [row] })}
            >
              <Square className="h-3.5 w-3.5" />
              Stop
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-9 w-9 shrink-0"
                  aria-label={`More actions for ${row.process_name ?? row.service}`}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  disabled={row.pid === null}
                  className="gap-2 text-destructive focus:text-destructive"
                  onSelect={() => setConfirmState({ type: "force-stop", rows: [row] })}
                >
                  <XOctagon className="h-4 w-4" />
                  Force Stop
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2 text-muted-foreground"
                  onSelect={() =>
                    setCopyCommandState({
                      title: `Block port ${row.port ?? 0} (${row.protocol.toUpperCase()})`,
                      description: "Firewall management isn't implemented yet.",
                      commands: blockPortCommands(row.port ?? 0, row.protocol),
                    })
                  }
                >
                  <Ban className="h-4 w-4" />
                  Block Port
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2 text-muted-foreground"
                  onSelect={() =>
                    setCopyCommandState({
                      title: `Unblock port ${row.port ?? 0} (${row.protocol.toUpperCase()})`,
                      description: "Firewall management isn't implemented yet.",
                      commands: unblockPortCommands(row.port ?? 0, row.protocol),
                    })
                  }
                >
                  <ShieldOff className="h-4 w-4" />
                  Unblock Port
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={row.pid === null}
                  className="gap-2"
                  onSelect={() =>
                    row.pid !== null &&
                    setCopyCommandState({
                      title: `Copy command — ${row.process_name ?? row.service} (PID ${row.pid})`,
                      commands: [...killCommands(row.pid, false), ...killCommands(row.pid, true)],
                    })
                  }
                >
                  <Terminal className="h-4 w-4" />
                  Copy Command
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2" onSelect={() => copyDetails(row)}>
                  <ClipboardCopy className="h-4 w-4" />
                  Copy Details
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onSelect={() => {
                    onRefetch();
                    toast.success("Refreshed");
                  }}
                >
                  <RefreshCw className="h-4 w-4" />
                  Rescan
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </Card>
      ))}

      {confirmState && (
        <ConfirmActionDialog
          open={Boolean(confirmState)}
          onOpenChange={(open) => !open && setConfirmState(null)}
          actionType={confirmState.type}
          rows={confirmState.rows}
          requiresAdmin={privilege ? !privilege.is_elevated : false}
          isPending={stopMutation.isPending || forceStopMutation.isPending}
          onConfirm={runAction}
        />
      )}

      {copyCommandState && (
        <CopyCommandDialog
          open={Boolean(copyCommandState)}
          onOpenChange={(open) => !open && setCopyCommandState(null)}
          title={copyCommandState.title}
          description={copyCommandState.description}
          commands={copyCommandState.commands}
        />
      )}
    </div>
  );
}
