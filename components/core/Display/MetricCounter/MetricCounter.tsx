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
      <div className="flex items-center gap-2">
        <p className="text-xs font-semibold text-text-secondary">{label}</p>
        {createElement(icon, {
          "aria-hidden": true,
          className: "order-first h-7 w-7 shrink-0 rounded-lg bg-overview-accent/10 p-1.5 text-overview-accent",
          strokeWidth: 1.75,
        })}
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="font-telemetry text-2xl font-semibold tracking-tight text-text-primary">{value}</span>
        {suffix && <span className="text-xs text-text-secondary">{suffix}</span>}
      </div>
      {detail && <p className="mt-2 text-xs text-text-muted">{detail}</p>}
    </PanelCard>
  );
}
