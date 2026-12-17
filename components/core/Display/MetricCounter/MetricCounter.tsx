import { createElement } from "react";
import { PanelCard } from "../PanelCard";
import type { MetricCounterProps } from "./MetricCounter.interface";

export function MetricCounter({
  tone = "accent",
  label,
  value,
  icon,
  suffix,
  detail,
}: MetricCounterProps) {
  return (
    <PanelCard className="min-w-0 rounded-xl">
      <div className="flex items-center gap-2">
        <p className="text-xs font-semibold text-text-secondary">{label}</p>
        {createElement(icon, {
          "aria-hidden": true,
          className: "order-first h-7 w-7 shrink-0 rounded-lg p-1.5",
          style: {
            color: `var(--overview-${tone}, var(--text-secondary))`,
            backgroundColor: "color-mix(in srgb, currentColor 8%, transparent)",
          },
          strokeWidth: 1.75,
        })}
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="font-telemetry text-2xl font-semibold tracking-tight text-text-primary">{value}</span>
        {suffix && <span className="text-xs text-text-secondary">{suffix}</span>}
      </div>
      {detail && <p className="mt-2 text-xs text-text-secondary">{detail}</p>}
    </PanelCard>
  );
}
