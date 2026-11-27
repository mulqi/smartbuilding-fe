import type { LucideIcon } from "lucide-react";

export interface MetricCounterProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  suffix?: string;
  detail?: string;
}
