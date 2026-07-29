import { type ReactNode, useState } from "react";
import { Sidebar } from "./Sidebar";
import { MobileDrawer } from "./MobileDrawer";
import { TopNav } from "./TopNav";
import { AlertBanner } from "./AlertBanner";
import { useSystemSummary } from "@/hooks/useSystemSummary";
import { SIDEBAR_COLLAPSED_STORAGE_KEY } from "@/lib/constants";

function readCollapsedPref(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(readCollapsedPref);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: summary } = useSystemSummary();

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="flex min-h-svh w-full bg-background">
      <Sidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      <MobileDrawer open={mobileOpen} onOpenChange={setMobileOpen} />

      <div className="flex min-h-svh min-w-0 flex-1 flex-col">
        <TopNav onOpenMobileMenu={() => setMobileOpen(true)} />
        {summary && summary.security_warnings.length > 0 && (
          <AlertBanner warnings={summary.security_warnings} />
        )}
        <main className="min-w-0 flex-1 overflow-x-hidden px-4 py-5 md:px-6 md:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
