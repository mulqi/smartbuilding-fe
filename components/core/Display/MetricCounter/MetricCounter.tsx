import { createElement } from "react";
import { PanelCard } from "../PanelCard";
import type { MetricCounterProps } from "./MetricCounter.interface";

export function MetricCounter({
  label,
  value,
  icon,
  suffix,
  detail,
}: MetricCounterProps) {
  return (
    <PanelCard className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.07em] text-text-secondary">{label}</p>
        {createElement(icon, {
          "aria-hidden": true,
          className: "h-4 w-4 shrink-0 text-[var(--text-muted)]",
          strokeWidth: 1.75,
        })}
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="font-telemetry text-2xl font-medium tracking-tight text-text-primary">{value}</span>
        {suffix && <span className="text-xs text-text-secondary">{suffix}</span>}
      </div>
      {detail && <p className="mt-2 text-xs text-text-muted">{detail}</p>}
    </PanelCard>
  );
}
