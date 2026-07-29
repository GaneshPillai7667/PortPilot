import { type FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  ChevronDown,
  Laptop,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Radio,
  Search,
  Settings as SettingsIcon,
  ShieldQuestion,
  Sun,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useHealth, useHostInfo } from "@/hooks/useSystemSummary";
import { useTheme, type ThemePreference } from "@/hooks/useTheme";
import { getPageTitle } from "./navItems";

interface TopNavProps {
  onOpenMobileMenu: () => void;
}

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function TopNav({ onOpenMobileMenu }: TopNavProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const { data: health, isError: healthError } = useHealth();
  const { data: host } = useHostInfo();
  const { preference, setPreference } = useTheme();

  const connected = !healthError && health?.status === "ok";
  const pageTitle = getPageTitle(location.pathname);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchValue.trim();
    navigate(trimmed ? `/local?search=${encodeURIComponent(trimmed)}` : "/local");
  };

  const CurrentThemeIcon =
    THEME_OPTIONS.find((option) => option.value === preference)?.icon ?? Laptop;

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 md:hidden"
        onClick={onOpenMobileMenu}
        aria-label="Open navigation menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="min-w-0 shrink-0">
        <h1 className="truncate text-base font-semibold leading-tight">
          {pageTitle}
        </h1>
      </div>

      <Separator orientation="vertical" className="hidden h-6 sm:block" />

      <form
        onSubmit={handleSearchSubmit}
        role="search"
        className="hidden min-w-0 flex-1 max-w-md sm:block"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search hosts, ports, processes…"
            aria-label="Global search"
            className="h-9 pl-8"
          />
        </div>
      </form>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className={cn(
                "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium lg:flex",
                connected
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-destructive/30 bg-destructive/10 text-destructive",
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  connected ? "bg-success" : "bg-destructive",
                )}
                aria-hidden="true"
              />
              {connected ? "Connected" : "Disconnected"}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            {connected
              ? `API reachable${host?.hostname ? ` — ${host.hostname}` : ""}`
              : "Unable to reach the PortPilot API"}
          </TooltipContent>
        </Tooltip>

        {host?.hostname && (
          <span className="hidden max-w-[10rem] truncate text-xs text-muted-foreground xl:inline">
            {host.hostname}
          </span>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <span className="hidden items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground lg:flex">
              <Radio className="h-3 w-3" aria-hidden="true" />
              Idle
            </span>
          </TooltipTrigger>
          <TooltipContent>
            No active scan — the Remote Scanner isn&apos;t built yet
          </TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 px-2"
              aria-label="Change theme"
            >
              <CurrentThemeIcon className="h-4 w-4" />
              <ChevronDown className="h-3 w-3 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuLabel>Theme</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {THEME_OPTIONS.map((option) => {
              const OptionIcon = option.icon;
              return (
                <DropdownMenuItem
                  key={option.value}
                  onSelect={() => setPreference(option.value)}
                  className="gap-2"
                >
                  <OptionIcon className="h-4 w-4" />
                  <span className="flex-1">{option.label}</span>
                  {preference === option.value && (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative"
            >
              <Bell className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72">
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <ShieldQuestion className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm font-medium">No notifications yet</p>
              <p className="text-xs text-muted-foreground">
                You&apos;ll see security and system alerts here.
              </p>
            </div>
          </PopoverContent>
        </Popover>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open settings"
              onClick={() => navigate("/settings")}
            >
              <SettingsIcon className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Settings</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              aria-label="Administrator account menu"
            >
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-primary/10 text-primary">
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Administrator</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>Manage account (soon)</DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => navigate("/settings")}
              className="gap-2"
            >
              <SettingsIcon className="h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled className="gap-2">
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
