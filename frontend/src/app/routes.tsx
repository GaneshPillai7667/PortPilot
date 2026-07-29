import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";

const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const ProcessesPage = lazy(() => import("@/pages/ProcessesPage"));
const RemoteScannerPage = lazy(() => import("@/pages/RemoteScannerPage"));
const ManagedAgentsPage = lazy(() => import("@/pages/ManagedAgentsPage"));
const FirewallRulesPage = lazy(() => import("@/pages/FirewallRulesPage"));
const CommandGeneratorPage = lazy(() => import("@/pages/CommandGeneratorPage"));
const AuditLogPage = lazy(() => import("@/pages/AuditLogPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const HelpPage = lazy(() => import("@/pages/HelpPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function RouteFallback() {
  return (
    <div className="flex h-64 w-full items-center justify-center text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      <span className="sr-only">Loading page…</span>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/local" element={<ProcessesPage />} />
        <Route path="/remote-scanner" element={<RemoteScannerPage />} />
        <Route path="/agents" element={<ManagedAgentsPage />} />
        <Route path="/firewall" element={<FirewallRulesPage />} />
        <Route path="/commands" element={<CommandGeneratorPage />} />
        <Route path="/audit-log" element={<AuditLogPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
