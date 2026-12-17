"use client";

import { useMemo } from "react";
import { PanelCard } from "@/components/core";
import { hourlyEnergy, TRANSLATIONS } from "@/lib";
import { useBuildingStore } from "@/store";
import type { EnergyChartProps } from "./EnergyChart.interface";

export function EnergyChart({ locale }: EnergyChartProps) {
	const entries = useBuildingStore((state) => state.telemetrySummary);
	const readings = useMemo(() => hourlyEnergy(entries, locale), [entries, locale]);
	const t = TRANSLATIONS[locale].overview;

	return (
		<PanelCard className="min-w-0">
			<figure>
				<figcaption className="text-sm font-medium uppercase tracking-wider text-text-secondary">
					{t.hourlyEnergy} <span className="font-telemetry normal-case">(kWh)</span>
				</figcaption>
				{readings.length ? (
					<ol className="mt-4 flex gap-2 overflow-x-auto pb-2 font-telemetry text-xs">
						{readings.map(({ time, label, value, height }) => (
							<li key={time} className="min-w-12 flex-1 text-center">
								<span className="sr-only">{label} </span>
								{value}
								<div className="my-2 flex h-32 items-end justify-center border-b border-border-active">
									<div
										className="w-3/5 max-w-10 rounded-t-sm bg-accent-primary"
										style={{ height: height + "%" }}
									/>
								</div>
								<span aria-hidden="true" className="text-text-muted">{label}</span>
							</li>
						))}
					</ol>
				) : (
					<p className="mt-3 text-sm text-text-muted">{t.noEnergy}</p>
				)}
			</figure>
		</PanelCard>
	);
}
