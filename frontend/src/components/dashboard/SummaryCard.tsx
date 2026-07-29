import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/formatters";
import { useRollingMetric } from "@/hooks/useRollingMetric";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type SummaryCardTone = "default" | "warning" | "destructive";

interface SummaryCardProps {
  index: number;
  label: string;
  value: number;
  icon: LucideIcon;
  to?: string;
  tone?: SummaryCardTone;
  helperText?: string;
}

/** Animates a number counting up/down from its previous value to the next. */
function useAnimatedNumber(value: number, disabled: boolean) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    if (from === to) {
      setDisplay(to);
      return;
    }
    if (disabled) {
      prevRef.current = to;
      setDisplay(to);
      return;
    }

    const duration = 500;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) * (1 - progress);
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, disabled]);

  return display;
}

const TONE_ICON_CLASSES: Record<SummaryCardTone, string> = {
  default: "bg-primary/10 text-primary",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
};

const TONE_CHART_COLORS: Record<SummaryCardTone, string> = {
  default: "hsl(var(--primary))",
  warning: "hsl(var(--warning))",
  destructive: "hsl(var(--destructive))",
};

export function SummaryCard({
  index,
  label,
  value,
  icon: Icon,
  to,
  tone = "default",
  helperText,
}: SummaryCardProps) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const animatedValue = useAnimatedNumber(value, reducedMotion);
  const samples = useRollingMetric(value);
  const chartColor = TONE_CHART_COLORS[tone];

  const isClickable = Boolean(to);

  const activate = () => {
    if (!to) return;
    if (to.startsWith("#")) {
      document
        .querySelector(to)
        ?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      return;
    }
    navigate(to);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: reducedMotion ? 0 : index * 0.05 }}
      whileHover={isClickable ? { y: -2 } : undefined}
    >
      <Card
        role={isClickable ? "button" : undefined}
        tabIndex={isClickable ? 0 : undefined}
        onClick={isClickable ? activate : undefined}
        onKeyDown={
          isClickable
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  activate();
                }
              }
            : undefined
        }
        aria-label={isClickable ? `${label}: ${formatNumber(value)}. View details.` : undefined}
        className={cn(
          "relative flex flex-col justify-between overflow-hidden p-4 transition-shadow duration-200",
          isClickable &&
            "cursor-pointer hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg",
              TONE_ICON_CLASSES[tone],
            )}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>
          {samples.length > 1 && (
            <div className="h-9 w-20 opacity-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={samples} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id={`spark-${label}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColor} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={chartColor}
                    strokeWidth={1.5}
                    fill={`url(#spark-${label})`}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="mt-3">
          <p className="text-2xl font-semibold tabular-nums tracking-tight">
            {formatNumber(animatedValue)}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">{label}</p>
          {helperText && (
            <p className="mt-1 text-xs text-muted-foreground/80">{helperText}</p>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
