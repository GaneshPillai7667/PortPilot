import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, History, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SummaryCardsGrid } from "@/components/dashboard/SummaryCardsGrid";
import { NetworkOverview } from "@/components/dashboard/NetworkOverview";
import { useSystemSummary } from "@/hooks/useSystemSummary";
import { formatRelativeTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { data: summary, isLoading, isError, refetch, isFetching } =
    useSystemSummary();

  if (isError && !summary) {
    return (
      <div className="mx-auto max-w-lg py-16">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Couldn&apos;t load dashboard data</AlertTitle>
          <AlertDescription className="mt-1">
            PortPilot couldn&apos;t reach the backend API. Confirm it&apos;s
            running and try again.
          </AlertDescription>
        </Alert>
        <Button className="mt-4 gap-2" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Overview</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {summary
              ? `Last updated ${formatRelativeTime(summary.generated_at)}`
              : "Loading live metrics…"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {summary?.limited_privilege && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Running with limited privileges</AlertTitle>
          <AlertDescription>
            Some process and port details may be hidden until PortPilot is run
            with elevated privileges.
          </AlertDescription>
        </Alert>
      )}

      <SummaryCardsGrid summary={summary} isLoading={isLoading} />

      <NetworkOverview />

      <motion.div
        id="recent-actions"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-muted-foreground" />
              Recent administrative actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!summary || summary.recent_actions.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
                <p className="text-sm font-medium">No actions recorded yet</p>
                <p className="max-w-sm text-xs text-muted-foreground">
                  Actions like stopping a process from the Local Machine page
                  will show up here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {summary.recent_actions.map((action) => (
                  <li
                    key={action.id}
                    className="flex items-start justify-between gap-3 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">
                        {action.action}{" "}
                        <span className="font-normal text-muted-foreground">
                          on {action.target}
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {action.message}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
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
                      <span className="text-[10px] text-muted-foreground">
                        {formatRelativeTime(action.timestamp)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
