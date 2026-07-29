import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, Loader2, ShieldAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import type { ProcessPortRow } from "@/types/process";

export type ConfirmActionType = "stop" | "force-stop";

interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actionType: ConfirmActionType;
  rows: ProcessPortRow[];
  requiresAdmin: boolean;
  isPending: boolean;
  onConfirm: () => void;
}

export function ConfirmActionDialog({
  open,
  onOpenChange,
  actionType,
  rows,
  requiresAdmin,
  isPending,
  onConfirm,
}: ConfirmActionDialogProps) {
  const [acknowledged, setAcknowledged] = useState(false);
  const isForce = actionType === "force-stop";
  const isBulk = rows.length > 1;
  const primaryRow = rows[0];

  useEffect(() => {
    if (open) setAcknowledged(false);
  }, [open]);

  const confirmDisabled = isPending || rows.length === 0 || (isForce && !acknowledged);

  const confirmLabel = isBulk
    ? `${isForce ? "Force Stop" : "Stop"} ${rows.length} Processes`
    : isForce
      ? "Force Stop Process"
      : "Stop Process";

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isForce ? (
              <ShieldAlert className="h-5 w-5 text-destructive" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-destructive" />
            )}
            {isForce ? "Force stop process" : "Stop process"}
          </DialogTitle>
          <DialogDescription>
            {isForce
              ? "This immediately terminates the process without giving it a chance to shut down gracefully. Unsaved data in the process may be lost."
              : "This sends a graceful termination request to the process."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3 text-sm">
          <Row label="Action" value={isForce ? "Force Stop" : "Stop"} />
          {!isBulk && primaryRow ? (
            <>
              <Row label="Host" value={primaryRow.host || "-"} />
              <Row label="Process name" value={primaryRow.process_name ?? "-"} />
              <Row label="PID" value={primaryRow.pid ?? "-"} />
              <Row label="Port" value={primaryRow.port ?? "-"} />
              <Row label="Protocol" value={primaryRow.protocol.toUpperCase()} />
            </>
          ) : (
            <div>
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                {rows.length} processes selected
              </p>
              <ul className="max-h-32 space-y-1 overflow-y-auto scrollbar-thin text-xs">
                {rows.slice(0, 6).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{r.process_name ?? r.service}</span>
                    <span className="shrink-0 font-mono text-muted-foreground">
                      PID {r.pid ?? "-"}
                    </span>
                  </li>
                ))}
                {rows.length > 6 && (
                  <li className="text-muted-foreground">
                    +{rows.length - 6} more…
                  </li>
                )}
              </ul>
            </div>
          )}
          <Separator />
          <Row
            label="Possible impact"
            value={
              isForce
                ? "In-progress work or open connections tied to this process will be lost."
                : "Dependent services or connections may briefly drop while the process exits."
            }
            multiline
          />
          <Row
            label="Requires admin/root"
            value={
              <Badge variant={requiresAdmin ? "destructive" : "secondary"}>
                {requiresAdmin ? "Yes" : "No"}
              </Badge>
            }
          />
        </div>

        {isForce && (
          <label className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
            <Checkbox
              checked={acknowledged}
              onCheckedChange={(v) => setAcknowledged(Boolean(v))}
              className="mt-0.5"
            />
            <span>I understand that unsaved data may be lost.</span>
          </label>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={confirmDisabled}
            className="gap-2"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({
  label,
  value,
  multiline,
}: {
  label: string;
  value: ReactNode;
  multiline?: boolean;
}) {
  return (
    <div className={multiline ? "space-y-0.5" : "flex items-center justify-between gap-3"}>
      <Label className="shrink-0 text-xs text-muted-foreground">{label}</Label>
      <span className={multiline ? "block text-xs text-foreground" : "truncate text-right text-xs font-medium"}>
        {value}
      </span>
    </div>
  );
}
