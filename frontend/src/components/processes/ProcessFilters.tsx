import { useEffect, useState } from "react";
import { Filter, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import type { Protocol, RowStatus } from "@/types/process";

const PROTOCOL_OPTIONS: Protocol[] = ["tcp", "udp"];
const STATUS_OPTIONS: RowStatus[] = [
  "listening",
  "established",
  "closed",
  "blocked",
  "unknown",
];

interface ProcessFiltersProps {
  searchInputValue: string;
  onSearchInputChange: (value: string) => void;
  protocolFilter: Set<Protocol>;
  onProtocolFilterChange: (next: Set<Protocol>) => void;
  statusFilter: Set<RowStatus>;
  onStatusFilterChange: (next: Set<RowStatus>) => void;
  stateFilter: Set<string>;
  onStateFilterChange: (next: Set<string>) => void;
  availableStates: string[];
  onClearAll: () => void;
}

function toggle<T>(set: Set<T>, value: T): Set<T> {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export function ProcessFilters({
  searchInputValue,
  onSearchInputChange,
  protocolFilter,
  onProtocolFilterChange,
  statusFilter,
  onStatusFilterChange,
  stateFilter,
  onStateFilterChange,
  availableStates,
  onClearAll,
}: ProcessFiltersProps) {
  const [localSearch, setLocalSearch] = useState(searchInputValue);

  // Keep local input in sync if parent value changes externally (e.g. deep link)
  useEffect(() => {
    setLocalSearch(searchInputValue);
  }, [searchInputValue]);

  useEffect(() => {
    const handle = setTimeout(() => {
      onSearchInputChange(localSearch);
    }, 250);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSearch]);

  const activeFilterCount =
    protocolFilter.size + statusFilter.size + stateFilter.size;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-full max-w-xs">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search host, IP, service, process, PID, user…"
          aria-label="Search processes and ports"
          className="h-9 pl-8"
        />
        {localSearch && (
          <button
            type="button"
            onClick={() => setLocalSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 gap-1.5">
            <Filter className="h-3.5 w-3.5" />
            Filters
            {activeFilterCount > 0 && (
              <Badge
                variant="secondary"
                className="ml-0.5 h-4 min-w-4 rounded-full px-1 text-[10px]"
              >
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Protocol
              </p>
              <div className="flex flex-col gap-1.5">
                {PROTOCOL_OPTIONS.map((protocol) => (
                  <label
                    key={protocol}
                    className="flex items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={protocolFilter.has(protocol)}
                      onCheckedChange={() =>
                        onProtocolFilterChange(toggle(protocolFilter, protocol))
                      }
                    />
                    <span className="uppercase">{protocol}</span>
                  </label>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Status
              </p>
              <div className="flex flex-col gap-1.5">
                {STATUS_OPTIONS.map((status) => (
                  <label key={status} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={statusFilter.has(status)}
                      onCheckedChange={() =>
                        onStatusFilterChange(toggle(statusFilter, status))
                      }
                    />
                    <span className="capitalize">{status}</span>
                  </label>
                ))}
              </div>
            </div>

            {availableStates.length > 0 && (
              <>
                <Separator />
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    State
                  </p>
                  <div className="flex max-h-32 flex-col gap-1.5 overflow-y-auto scrollbar-thin">
                    {availableStates.map((state) => (
                      <label
                        key={state}
                        className="flex items-center gap-2 text-sm"
                      >
                        <Checkbox
                          checked={stateFilter.has(state)}
                          onCheckedChange={() =>
                            onStateFilterChange(toggle(stateFilter, state))
                          }
                        />
                        <span>{state}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeFilterCount > 0 && (
              <>
                <Separator />
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-full text-xs"
                  onClick={onClearAll}
                >
                  Clear all filters
                </Button>
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {activeFilterCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="h-9 gap-1 text-xs text-muted-foreground"
          onClick={onClearAll}
        >
          <X className="h-3 w-3" />
          Clear
        </Button>
      )}

      <Label className="sr-only" htmlFor="process-search">
        Search
      </Label>
    </div>
  );
}
