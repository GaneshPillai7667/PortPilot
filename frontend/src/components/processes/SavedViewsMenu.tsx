import { useEffect, useState } from "react";
import type { SortingState, VisibilityState } from "@tanstack/react-table";
import { Bookmark, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SAVED_VIEWS_STORAGE_KEY } from "@/lib/constants";
import type { Protocol, RowStatus } from "@/types/process";

export interface SavedViewState {
  search: string;
  protocolFilter: Protocol[];
  statusFilter: RowStatus[];
  stateFilter: string[];
  sorting: SortingState;
  columnVisibility: VisibilityState;
  columnOrder: string[];
}

interface SavedView {
  id: string;
  name: string;
  state: SavedViewState;
}

function readSavedViews(): SavedView[] {
  try {
    const raw = localStorage.getItem(SAVED_VIEWS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedView[]) : [];
  } catch {
    return [];
  }
}

function persistSavedViews(views: SavedView[]) {
  localStorage.setItem(SAVED_VIEWS_STORAGE_KEY, JSON.stringify(views));
}

interface SavedViewsMenuProps {
  currentState: SavedViewState;
  onApply: (state: SavedViewState) => void;
}

export function SavedViewsMenu({ currentState, onApply }: SavedViewsMenuProps) {
  const [views, setViews] = useState<SavedView[]>([]);
  const [newViewName, setNewViewName] = useState("");
  const [savePopoverOpen, setSavePopoverOpen] = useState(false);

  useEffect(() => {
    setViews(readSavedViews());
  }, []);

  const handleSave = () => {
    const trimmed = newViewName.trim();
    if (!trimmed) return;
    const next: SavedView[] = [
      ...views.filter((v) => v.name !== trimmed),
      { id: crypto.randomUUID(), name: trimmed, state: currentState },
    ];
    setViews(next);
    persistSavedViews(next);
    setNewViewName("");
    setSavePopoverOpen(false);
  };

  const handleDelete = (id: string) => {
    const next = views.filter((v) => v.id !== id);
    setViews(next);
    persistSavedViews(next);
  };

  return (
    <div className="flex items-center gap-1.5">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 gap-1.5">
            <Bookmark className="h-3.5 w-3.5" />
            Saved Views
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>Saved views</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {views.length === 0 && (
            <p className="px-2 py-3 text-center text-xs text-muted-foreground">
              No saved views yet. Configure filters/columns, then save one.
            </p>
          )}
          {views.map((view) => (
            <div
              key={view.id}
              className="flex items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            >
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-left"
                onClick={() => onApply(view.state)}
              >
                {view.name}
              </button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                aria-label={`Delete saved view ${view.name}`}
                onClick={() => handleDelete(view.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Popover open={savePopoverOpen} onOpenChange={setSavePopoverOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 gap-1.5">
            <Save className="h-3.5 w-3.5" />
            Save view
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64">
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Save current filters, sort & columns
          </p>
          <div className="flex items-center gap-2">
            <Input
              value={newViewName}
              onChange={(e) => setNewViewName(e.target.value)}
              placeholder="View name"
              className="h-8"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
              }}
            />
            <Button size="sm" className="h-8" onClick={handleSave} disabled={!newViewName.trim()}>
              Save
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
