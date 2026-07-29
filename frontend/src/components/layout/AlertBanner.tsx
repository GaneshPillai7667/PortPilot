import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ShieldAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DISMISSED_ALERTS_STORAGE_KEY } from "@/lib/constants";
import type { SecurityWarning } from "@/types/common";

function readDismissed(): string[] {
  try {
    const raw = localStorage.getItem(DISMISSED_ALERTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function persistDismissed(ids: string[]) {
  localStorage.setItem(DISMISSED_ALERTS_STORAGE_KEY, JSON.stringify(ids));
}

interface AlertBannerProps {
  warnings: SecurityWarning[];
}

export function AlertBanner({ warnings }: AlertBannerProps) {
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    setDismissed(readDismissed());
  }, []);

  const visible = warnings.filter((w) => !dismissed.includes(w.id));

  if (visible.length === 0) return null;

  const handleDismiss = (id: string) => {
    setDismissed((prev) => {
      const next = [...prev, id];
      persistDismissed(next);
      return next;
    });
  };

  return (
    <div
      id="security-alert-banners"
      className="flex flex-col gap-2 border-b border-border bg-background px-4 py-2.5 md:px-6"
    >
      <AnimatePresence initial={false}>
        {visible.map((warning) => {
          const isCritical = warning.severity === "critical";
          const Icon = isCritical ? ShieldAlert : AlertTriangle;
          return (
            <motion.div
              key={warning.id}
              layout
              initial={{ opacity: 0, height: 0, marginTop: -8 }}
              animate={{ opacity: 1, height: "auto", marginTop: 0 }}
              exit={{ opacity: 0, height: 0, marginTop: -8 }}
              transition={{ duration: 0.2 }}
              role="alert"
              className={cn(
                "flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm",
                isCritical
                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                  : "border-warning/30 bg-warning/10 text-warning",
              )}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-medium leading-tight">
                  {warning.title}
                  <span className="ml-2 rounded-full border border-current/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                    {warning.severity}
                  </span>
                </p>
                <p className="mt-0.5 text-current/90 opacity-90">
                  {warning.detail}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 shrink-0 text-current hover:bg-current/10 hover:text-current"
                onClick={() => handleDismiss(warning.id)}
                aria-label={`Dismiss warning: ${warning.title}`}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
