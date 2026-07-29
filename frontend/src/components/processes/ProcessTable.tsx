import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnSizingState,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ClipboardCopy,
  Download,
  FileJson,
  Inbox,
  RefreshCw,
  Square,
  XOctagon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { ProcessFilters } from "./ProcessFilters";
import { ColumnVisibilityMenu } from "./ColumnVisibilityMenu";
import { SavedViewsMenu, type SavedViewState } from "./SavedViewsMenu";
import {
  buildProcessColumns,
  DEFAULT_COLUMN_ORDER,
  PINNED_COLUMN_IDS,
} from "./ProcessTableColumns";
import { ConfirmActionDialog, type ConfirmActionType } from "./ConfirmActionDialog";
import { CopyCommandDialog } from "@/components/commands/CopyCommandDialog";
import { useStopProcess, useForceStopProcess } from "@/hooks/useProcessActions";
import { usePrivilegeStatus } from "@/hooks/useSystemSummary";
import { blockPortCommands, killCommands, unblockPortCommands, type OsCommand } from "@/lib/commands";
import { exportRowsAsCsv, exportRowsAsJson } from "@/lib/exportData";
import { formatDateTime, formatMemoryMb, formatPercent } from "@/lib/formatters";
import type { ProcessPortRow, Protocol, RowStatus } from "@/types/process";

const ROW_HEIGHT = 44;
const TABLE_HEIGHT = 560;

interface ProcessTableProps {
  rows: ProcessPortRow[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onRefetch: () => void;
  initialSearch: string;
  initialStatus: RowStatus | null;
  onOpenDrawer: (pid: number) => void;
}

function buildRowSignature(row: ProcessPortRow): string {
  return `${row.status}|${row.state}|${row.cpu_percent}|${row.memory_mb}|${row.port}`;
}

export function ProcessTable({
  rows,
  isLoading,
  isError,
  onRetry,
  onRefetch,
  initialSearch,
  initialStatus,
  onOpenDrawer,
}: ProcessTableProps) {
  const [search, setSearch] = useState(initialSearch);
  const [protocolFilter, setProtocolFilter] = useState<Set<Protocol>>(new Set());
  const [statusFilter, setStatusFilter] = useState<Set<RowStatus>>(
    () => new Set(initialStatus ? [initialStatus] : []),
  );
  const [stateFilter, setStateFilter] = useState<Set<string>>(new Set());

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnOrder, setColumnOrder] = useState<string[]>(DEFAULT_COLUMN_ORDER);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const [confirmState, setConfirmState] = useState<{
    type: ConfirmActionType;
    rows: ProcessPortRow[];
  } | null>(null);
  const [copyCommandState, setCopyCommandState] = useState<{
    title: string;
    description?: string;
    commands: OsCommand[];
  } | null>(null);

  const [focusedRowIndex, setFocusedRowIndex] = useState(0);
  const [flashIds, setFlashIds] = useState<Set<string>>(new Set());
  const prevSignaturesRef = useRef<Map<string, string>>(new Map());

  const containerRef = useRef<HTMLDivElement>(null);
  const { data: privilege } = usePrivilegeStatus();
  const stopMutation = useStopProcess();
  const forceStopMutation = useForceStopProcess();

  // Flash rows whose data actually changed between polls.
  useEffect(() => {
    const prevMap = prevSignaturesRef.current;
    const nextMap = new Map<string, string>();
    const changed = new Set<string>();
    for (const row of rows) {
      const sig = buildRowSignature(row);
      nextMap.set(row.id, sig);
      const prevSig = prevMap.get(row.id);
      if (prevSig !== undefined && prevSig !== sig) changed.add(row.id);
    }
    prevSignaturesRef.current = nextMap;
    if (changed.size > 0) {
      setFlashIds(changed);
      const timer = setTimeout(() => setFlashIds(new Set()), 1200);
      return () => clearTimeout(timer);
    }
  }, [rows]);

  const availableStates = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => r.state && set.add(r.state));
    return Array.from(set).sort();
  }, [rows]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (protocolFilter.size > 0 && !protocolFilter.has(row.protocol)) return false;
      if (statusFilter.size > 0 && !statusFilter.has(row.status)) return false;
      if (stateFilter.size > 0 && !stateFilter.has(row.state)) return false;
      if (!term) return true;
      const haystack = [
        row.host,
        row.ip_address,
        row.service,
        row.process_name,
        row.pid !== null ? String(row.pid) : "",
        row.user,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [rows, search, protocolFilter, statusFilter, stateFilter]);

  const requestStop = useCallback((row: ProcessPortRow) => {
    setConfirmState({ type: "stop", rows: [row] });
  }, []);
  const requestForceStop = useCallback((row: ProcessPortRow) => {
    setConfirmState({ type: "force-stop", rows: [row] });
  }, []);

  const copyDetails = useCallback(async (row: ProcessPortRow) => {
    const text = [
      `Host: ${row.host}`,
      `IP Address: ${row.ip_address}`,
      `Port: ${row.port ?? "-"}`,
      `Protocol: ${row.protocol.toUpperCase()}`,
      `Service: ${row.service}`,
      `Version: ${row.version ?? "-"}`,
      `Process: ${row.process_name ?? "-"} ${row.pid ? `(PID ${row.pid})` : ""}`,
      `User: ${row.user ?? "-"}`,
      `State: ${row.state}`,
      `Status: ${row.status}`,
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
  }, []);

  const handleRescan = useCallback(() => {
    onRefetch();
    toast.success("Refreshed");
  }, [onRefetch]);

  const handleCopyCommand = useCallback(
    (row: ProcessPortRow, mode: "kill" | "block" | "unblock") => {
      if (mode === "kill") {
        if (row.pid === null) {
          toast.error("No PID available to generate a command for");
          return;
        }
        setCopyCommandState({
          title: `Copy command — ${row.process_name ?? row.service} (PID ${row.pid})`,
          description: "Stop or force-stop this process manually from a terminal.",
          commands: [...killCommands(row.pid, false), ...killCommands(row.pid, true)],
        });
        return;
      }
      const port = row.port ?? 0;
      if (mode === "block") {
        setCopyCommandState({
          title: `Block port ${port} (${row.protocol.toUpperCase()})`,
          description:
            "Firewall management isn't implemented in PortPilot yet — run one of these manually.",
          commands: blockPortCommands(port, row.protocol),
        });
      } else {
        setCopyCommandState({
          title: `Unblock port ${port} (${row.protocol.toUpperCase()})`,
          description:
            "Firewall management isn't implemented in PortPilot yet — run one of these manually.",
          commands: unblockPortCommands(port, row.protocol),
        });
      }
    },
    [],
  );

  const columns = useMemo(
    () =>
      buildProcessColumns({
        onInspect: (row) => row.pid !== null && onOpenDrawer(row.pid),
        onRequestStop: requestStop,
        onRequestForceStop: requestForceStop,
        onCopyCommand: handleCopyCommand,
        onCopyDetails: copyDetails,
        onRescan: handleRescan,
      }),
    [onOpenDrawer, requestStop, requestForceStop, handleCopyCommand, copyDetails, handleRescan],
  );

  const table = useReactTable({
    data: filteredRows,
    columns,
    state: { sorting, columnVisibility, columnOrder, columnSizing, rowSelection },
    columnResizeMode: "onChange",
    enableRowSelection: true,
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnSizingChange: setColumnSizing,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const tableRows = table.getRowModel().rows;

  const rowVirtualizer = useVirtualizer({
    count: tableRows.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 12,
  });

  useEffect(() => {
    setFocusedRowIndex((idx) => Math.min(idx, Math.max(0, tableRows.length - 1)));
  }, [tableRows.length]);

  const moveColumn = useCallback((columnId: string, direction: "left" | "right") => {
    setColumnOrder((prev) => {
      const reorderable = prev.filter((id) => !PINNED_COLUMN_IDS.includes(id));
      const idx = reorderable.indexOf(columnId);
      if (idx === -1) return prev;
      const swapWith = direction === "left" ? idx - 1 : idx + 1;
      if (swapWith < 0 || swapWith >= reorderable.length) return prev;
      const next = [...reorderable];
      [next[idx], next[swapWith]] = [next[swapWith], next[idx]];
      return ["select", ...next, "actions"];
    });
  }, []);

  const handleContainerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (tableRows.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedRowIndex((i) => {
        const next = Math.min(i + 1, tableRows.length - 1);
        rowVirtualizer.scrollToIndex(next, { align: "auto" });
        return next;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedRowIndex((i) => {
        const next = Math.max(i - 1, 0);
        rowVirtualizer.scrollToIndex(next, { align: "auto" });
        return next;
      });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const row = tableRows[focusedRowIndex]?.original;
      if (row?.pid !== null && row?.pid !== undefined) onOpenDrawer(row.pid);
    }
  };

  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original);
  const exportTargetRows = selectedRows.length > 0 ? selectedRows : filteredRows;

  const savedViewState: SavedViewState = {
    search,
    protocolFilter: Array.from(protocolFilter),
    statusFilter: Array.from(statusFilter),
    stateFilter: Array.from(stateFilter),
    sorting,
    columnVisibility,
    columnOrder,
  };

  const applySavedView = (state: SavedViewState) => {
    setSearch(state.search);
    setProtocolFilter(new Set(state.protocolFilter));
    setStatusFilter(new Set(state.statusFilter));
    setStateFilter(new Set(state.stateFilter));
    setSorting(state.sorting);
    setColumnVisibility(state.columnVisibility);
    setColumnOrder(state.columnOrder);
    toast.success("Saved view applied");
  };

  const clearAllFilters = () => {
    setSearch("");
    setProtocolFilter(new Set());
    setStatusFilter(new Set());
    setStateFilter(new Set());
  };

  const confirmRequiresAdmin = privilege ? !privilege.is_elevated : false;

  const runAction = async () => {
    if (!confirmState) return;
    const { type, rows: targetRows } = confirmState;
    const mutation = type === "stop" ? stopMutation : forceStopMutation;
    const pids = targetRows.map((r) => r.pid).filter((pid): pid is number => pid !== null);
    await Promise.allSettled(pids.map((pid) => mutation.mutateAsync(pid)));
    setConfirmState(null);
    setRowSelection({});
  };

  const bulkCopyDetails = async () => {
    const json = JSON.stringify(selectedRows, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      toast.success(`Copied details for ${selectedRows.length} rows`);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-full rounded-md" />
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

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ProcessFilters
          searchInputValue={search}
          onSearchInputChange={setSearch}
          protocolFilter={protocolFilter}
          onProtocolFilterChange={setProtocolFilter}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          stateFilter={stateFilter}
          onStateFilterChange={setStateFilter}
          availableStates={availableStates}
          onClearAll={clearAllFilters}
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <SavedViewsMenu currentState={savedViewState} onApply={applySavedView} />
          <ColumnVisibilityMenu table={table} columnOrder={columnOrder} onMoveColumn={moveColumn} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="gap-2"
                onSelect={() => exportRowsAsCsv(exportTargetRows)}
              >
                <FileJson className="h-4 w-4" />
                Export CSV ({exportTargetRows.length})
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-2"
                onSelect={() => exportRowsAsJson(exportTargetRows)}
              >
                <FileJson className="h-4 w-4" />
                Export JSON ({exportTargetRows.length})
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={handleRescan}>
            <RefreshCw className="h-3.5 w-3.5" />
            Rescan
          </Button>
        </div>
      </div>

      {selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2">
          <p className="text-sm font-medium">
            {selectedRows.length} row{selectedRows.length === 1 ? "" : "s"} selected
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5"
              onClick={() => setConfirmState({ type: "stop", rows: selectedRows })}
            >
              <Square className="h-3.5 w-3.5" />
              Stop selected
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-destructive hover:text-destructive"
              onClick={() => setConfirmState({ type: "force-stop", rows: selectedRows })}
            >
              <XOctagon className="h-3.5 w-3.5" />
              Force stop selected
            </Button>
            <Button size="sm" variant="outline" className="h-8 gap-1.5" onClick={bulkCopyDetails}>
              <ClipboardCopy className="h-3.5 w-3.5" />
              Copy details
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5"
              onClick={() => exportRowsAsCsv(selectedRows, "portpilot-selected")}
            >
              <Download className="h-3.5 w-3.5" />
              Export selected
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8"
              onClick={() => setRowSelection({})}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {filteredRows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-16 text-center">
          <Inbox className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium">No matching processes or ports</p>
          <p className="max-w-sm text-xs text-muted-foreground">
            {rows.length === 0
              ? "No processes or ports were reported by the backend."
              : "Try adjusting your search or filters."}
          </p>
          {(search || protocolFilter.size || statusFilter.size || stateFilter.size) ? (
            <Button size="sm" variant="outline" onClick={clearAllFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>
      ) : (
        <div
          ref={containerRef}
          role="table"
          aria-label="Processes and ports"
          aria-rowcount={tableRows.length}
          tabIndex={0}
          onKeyDown={handleContainerKeyDown}
          className="scrollbar-thin overflow-auto rounded-lg border border-border focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ height: TABLE_HEIGHT }}
        >
          <div style={{ minWidth: table.getTotalSize() }}>
            <div
              role="row"
              className="sticky top-0 z-10 flex border-b border-border bg-card"
            >
              {table.getHeaderGroups()[0].headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sortDir = header.column.getIsSorted();
                return (
                  <div
                    key={header.id}
                    role="columnheader"
                    style={{ width: header.getSize() }}
                    className="relative flex shrink-0 select-none items-center gap-1 px-2.5 py-2 text-xs font-medium text-muted-foreground"
                  >
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="flex cursor-pointer items-center gap-1 truncate hover:text-foreground"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sortDir === "asc" ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : sortDir === "desc" ? (
                          <ArrowDown className="h-3 w-3" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      <span className="flex min-w-0 items-center gap-1 truncate">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </span>
                    )}
                    {header.column.getCanResize() && (
                      <div
                        onMouseDown={header.getResizeHandler()}
                        onTouchStart={header.getResizeHandler()}
                        className={cn(
                          "absolute right-0 top-0 h-full w-1.5 cursor-col-resize touch-none select-none",
                          header.column.getIsResizing() ? "bg-primary" : "hover:bg-border",
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative" }}>
              {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const row = tableRows[virtualRow.index];
                const isFocused = virtualRow.index === focusedRowIndex;
                const isFlashed = flashIds.has(row.original.id);
                return (
                  <div
                    key={row.id}
                    role="row"
                    aria-rowindex={virtualRow.index + 1}
                    aria-selected={row.getIsSelected()}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    onClick={() => {
                      setFocusedRowIndex(virtualRow.index);
                      if (row.original.pid !== null) onOpenDrawer(row.original.pid);
                    }}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: virtualRow.size,
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                    className={cn(
                      "flex cursor-pointer items-center border-b border-border/70 text-sm transition-colors hover:bg-accent/60",
                      row.getIsSelected() && "bg-primary/5",
                      isFocused && "ring-1 ring-inset ring-primary",
                      isFlashed && "row-flash",
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <div
                        key={cell.id}
                        role="cell"
                        style={{ width: cell.column.getSize() }}
                        className="shrink-0 truncate px-2.5 py-2"
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Showing {filteredRows.length} of {rows.length} rows
        {selectedRows.length > 0 ? ` · ${selectedRows.length} selected` : ""}
      </p>

      {confirmState && (
        <ConfirmActionDialog
          open={Boolean(confirmState)}
          onOpenChange={(open) => !open && setConfirmState(null)}
          actionType={confirmState.type}
          rows={confirmState.rows}
          requiresAdmin={confirmRequiresAdmin}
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
