import type { LucideIcon } from "lucide-react";

export interface MetricCounterProps {
  tone?: "positive" | "info" | "accent" | "energy";
  label: string;
  value: number | string;
  icon: LucideIcon;
  suffix?: string;
  detail?: string;
}
