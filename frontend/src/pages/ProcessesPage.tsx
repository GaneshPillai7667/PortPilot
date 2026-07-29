import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ProcessTable } from "@/components/processes/ProcessTable";
import { ProcessCardList } from "@/components/processes/ProcessCardList";
import { ProcessDetailDrawer } from "@/components/processes/ProcessDetailDrawer";
import { useProcesses } from "@/hooks/useProcesses";
import { useIsMobile } from "@/hooks/useMediaQuery";
import type { RowStatus } from "@/types/process";

const VALID_STATUSES: RowStatus[] = [
  "listening",
  "established",
  "closed",
  "blocked",
  "unknown",
];

export default function ProcessesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, isLoading, isError, refetch, isFetching } = useProcesses();
  const isMobile = useIsMobile();

  const initialSearch = searchParams.get("search") ?? "";
  const statusParam = searchParams.get("status");
  const initialStatus =
    statusParam && VALID_STATUSES.includes(statusParam as RowStatus)
      ? (statusParam as RowStatus)
      : null;

  const pidParam = searchParams.get("pid");
  const openPid = pidParam ? Number(pidParam) : null;
  const drawerOpen = openPid !== null && Number.isFinite(openPid);

  const setOpenPid = useCallback(
    (pid: number | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (pid === null) {
            next.delete("pid");
          } else {
            next.set("pid", String(pid));
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const rows = useMemo(() => data?.rows ?? [], [data]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Local Machine</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Live processes and ports on this host, polled every 5 seconds.
        </p>
      </div>

      {data?.limited_privilege && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Running with limited privileges</AlertTitle>
          <AlertDescription>
            Some process owners, command lines, or connections may be hidden.
            Run PortPilot&apos;s backend with elevated privileges to see everything.
          </AlertDescription>
        </Alert>
      )}

      {isMobile ? (
        <ProcessCardList
          rows={rows}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          onRefetch={() => refetch()}
          onOpenDrawer={setOpenPid}
        />
      ) : (
        <ProcessTable
          rows={rows}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          onRefetch={() => refetch()}
          initialSearch={initialSearch}
          initialStatus={initialStatus}
          onOpenDrawer={setOpenPid}
        />
      )}

      {isFetching && !isLoading && (
        <p className="text-xs text-muted-foreground">Refreshing…</p>
      )}

      <ProcessDetailDrawer
        pid={drawerOpen ? openPid : null}
        open={drawerOpen}
        onOpenChange={(open) => {
          if (!open) setOpenPid(null);
        }}
      />
    </div>
  );
}
