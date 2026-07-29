import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getStatusMeta, TONE_CLASSNAMES } from "@/lib/statusBadge";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = getStatusMeta(status);
  const Icon = meta.icon;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={status}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
          TONE_CLASSNAMES[meta.tone],
          className,
        )}
      >
        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
        {meta.label}
      </motion.span>
    </AnimatePresence>
  );
}
