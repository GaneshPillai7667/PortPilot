import { useEffect, useRef, useState } from "react";
import { ROLLING_METRIC_SAMPLES } from "@/lib/constants";

export interface MetricSample {
  t: number;
  v: number;
}

/**
 * Keeps a rolling client-side buffer of the last N samples for a metric
 * value, appending a new sample whenever `value` changes (by reference to
 * the previous value seen). Used to drive dashboard sparklines without any
 * backend history endpoint.
 */
export function useRollingMetric(
  value: number | null | undefined,
  maxSamples: number = ROLLING_METRIC_SAMPLES,
): MetricSample[] {
  const [samples, setSamples] = useState<MetricSample[]>([]);
  const lastValueRef = useRef<number | null | undefined>(undefined);

  useEffect(() => {
    if (value === null || value === undefined) return;
    if (lastValueRef.current === value) return;
    lastValueRef.current = value;
    setSamples((prev) => {
      const next = [...prev, { t: Date.now(), v: value }];
      if (next.length > maxSamples) {
        return next.slice(next.length - maxSamples);
      }
      return next;
    });
  }, [value, maxSamples]);

  return samples;
}
