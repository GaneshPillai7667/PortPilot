import {
  Ban,
  ClipboardCopy,
  Eye,
  MoreHorizontal,
  RefreshCw,
  ShieldOff,
  Square,
  Terminal,
  XOctagon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ProcessPortRow } from "@/types/process";

export interface ProcessRowActionHandlers {
  onInspect: (row: ProcessPortRow) => void;
  onRequestStop: (row: ProcessPortRow) => void;
  onRequestForceStop: (row: ProcessPortRow) => void;
  onCopyCommand: (row: ProcessPortRow, mode: "kill" | "block" | "unblock") => void;
  onCopyDetails: (row: ProcessPortRow) => void;
  onRescan: () => void;
}

interface ProcessRowActionsProps {
  row: ProcessPortRow;
  handlers: ProcessRowActionHandlers;
}

/** Defers an action until after the dropdown menu's close animation/focus
 * handling settles, avoiding focus-fight between Radix DropdownMenu and the
 * Dialog/Sheet that opens next. */
function deferred(fn: () => void) {
  setTimeout(fn, 0);
}

export function ProcessRowActions({ row, handlers }: ProcessRowActionsProps) {
  const hasPid = row.pid !== null;

  return (
    <div className="flex items-center justify-end gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label={`Inspect ${row.process_name ?? row.service}`}
            onClick={(e) => {
              e.stopPropagation();
              handlers.onInspect(row);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Inspect</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            disabled={!hasPid}
            aria-label={`Stop ${row.process_name ?? row.service}`}
            onClick={(e) => {
              e.stopPropagation();
              handlers.onRequestStop(row);
            }}
          >
            <Square className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{hasPid ? "Stop process" : "No PID available"}</TooltipContent>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label={`More actions for ${row.process_name ?? row.service}`}
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuItem
            disabled={!hasPid}
            className="gap-2 text-destructive focus:text-destructive"
            onSelect={() => deferred(() => handlers.onRequestForceStop(row))}
          >
            <XOctagon className="h-4 w-4" />
            Force Stop
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuItem
                className="gap-2 text-muted-foreground focus:text-muted-foreground"
                onSelect={() => deferred(() => handlers.onCopyCommand(row, "block"))}
              >
                <Ban className="h-4 w-4" />
                Block Port
              </DropdownMenuItem>
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-56">
              Firewall management isn&apos;t implemented yet — use Copy Command
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuItem
                className="gap-2 text-muted-foreground focus:text-muted-foreground"
                onSelect={() => deferred(() => handlers.onCopyCommand(row, "unblock"))}
              >
                <ShieldOff className="h-4 w-4" />
                Unblock Port
              </DropdownMenuItem>
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-56">
              Firewall management isn&apos;t implemented yet — use Copy Command
            </TooltipContent>
          </Tooltip>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="gap-2"
            disabled={!hasPid}
            onSelect={() => deferred(() => handlers.onCopyCommand(row, "kill"))}
          >
            <Terminal className="h-4 w-4" />
            Copy Command
          </DropdownMenuItem>
          <DropdownMenuItem
            className="gap-2"
            onSelect={() => handlers.onCopyDetails(row)}
          >
            <ClipboardCopy className="h-4 w-4" />
            Copy Details
          </DropdownMenuItem>
          <DropdownMenuItem className="gap-2" onSelect={() => handlers.onRescan()}>
            <RefreshCw className="h-4 w-4" />
            Rescan
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
