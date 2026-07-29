import { useState } from "react";
import { LayoutGrid, Network as NetworkIcon, TableIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useHostInfo } from "@/hooks/useSystemSummary";
import { useNetworkInterfaces } from "@/hooks/useNetworkInterfaces";
import { formatUptime } from "@/lib/formatters";
import { NetworkOverviewTable } from "./NetworkOverviewTable";
import { NetworkTopologyView } from "./NetworkTopologyView";

type ViewMode = "table" | "topology";

export function NetworkOverview() {
  const [view, setView] = useState<ViewMode>("table");
  const { data: host, isLoading: hostLoading } = useHostInfo();
  const { data: interfaces, isLoading: ifaceLoading } = useNetworkInterfaces();

  const isLoading = hostLoading || ifaceLoading;
  const activeListeners =
    interfaces?.filter((i) => i.is_up).length ?? undefined;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <NetworkIcon className="h-4 w-4 text-muted-foreground" />
            Network overview
          </CardTitle>
          <CardDescription>
            {isLoading
              ? "Loading host and interface details…"
              : `${host?.hostname ?? "Unknown host"} · ${host?.platform ?? "-"} ${host?.platform_version ?? ""}`}
          </CardDescription>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
          <Button
            type="button"
            variant={view === "table" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => setView("table")}
            aria-pressed={view === "table"}
          >
            <TableIcon className="h-3.5 w-3.5" />
            Table
          </Button>
          <Button
            type="button"
            variant={view === "topology" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => setView("topology")}
            aria-pressed={view === "topology"}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Topology
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : (
          <>
            <dl className="mb-4 grid grid-cols-2 gap-4 rounded-lg border border-border bg-muted/20 p-3 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-muted-foreground">Hostname</dt>
                <dd className="truncate font-medium">{host?.hostname ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Default gateway</dt>
                <dd className="truncate font-medium">
                  {host?.default_gateway ?? "Not detected"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Uptime</dt>
                <dd className="truncate font-medium">
                  {formatUptime(host?.uptime_seconds)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  Active listener interfaces
                </dt>
                <dd
                  className={cn(
                    "truncate font-medium",
                    activeListeners === 0 && "text-muted-foreground",
                  )}
                >
                  {activeListeners ?? "-"} / {interfaces?.length ?? 0}
                </dd>
              </div>
            </dl>

            {view === "table" ? (
              <NetworkOverviewTable interfaces={interfaces ?? []} />
            ) : (
              <NetworkTopologyView host={host} interfaces={interfaces ?? []} />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
