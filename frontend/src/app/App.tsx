import { AppShell } from "@/components/layout/AppShell";
import { Toaster } from "@/components/ui/sonner";
import { AppRoutes } from "./routes";

export default function App() {
  return (
    <>
      <AppShell>
        <AppRoutes />
      </AppShell>
      <Toaster position="top-right" closeButton richColors />
    </>
  );
}
