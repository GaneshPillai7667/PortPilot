import type { Table } from "@tanstack/react-table";
import { ArrowLeft, ArrowRight, Columns3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { COLUMN_LABELS, PINNED_COLUMN_IDS } from "./ProcessTableColumns";
import type { ProcessPortRow } from "@/types/process";

interface ColumnVisibilityMenuProps {
  table: Table<ProcessPortRow>;
  columnOrder: string[];
  onMoveColumn: (columnId: string, direction: "left" | "right") => void;
}

export function ColumnVisibilityMenu({
  table,
  columnOrder,
  onMoveColumn,
}: ColumnVisibilityMenuProps) {
  const reorderableIds = columnOrder.filter((id) => !PINNED_COLUMN_IDS.includes(id));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-1.5">
          <Columns3 className="h-3.5 w-3.5" />
          Columns
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-96 w-72 overflow-y-auto scrollbar-thin">
        <DropdownMenuLabel>Show / hide & reorder columns</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {reorderableIds.map((columnId, index) => {
          const column = table.getColumn(columnId);
          if (!column) return null;
          return (
            <div
              key={columnId}
              className="flex items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            >
              <label className="flex min-w-0 flex-1 items-center gap-2">
                <Checkbox
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                />
                <span className="truncate">{COLUMN_LABELS[columnId] ?? columnId}</span>
              </label>
              <div className="flex shrink-0 items-center gap-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  disabled={index === 0}
                  aria-label={`Move ${COLUMN_LABELS[columnId]} left`}
                  onClick={() => onMoveColumn(columnId, "left")}
                >
                  <ArrowLeft className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  disabled={index === reorderableIds.length - 1}
                  aria-label={`Move ${COLUMN_LABELS[columnId]} right`}
                  onClick={() => onMoveColumn(columnId, "right")}
                >
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
