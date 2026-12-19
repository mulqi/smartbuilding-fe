"use client";

import type { FloorPowerChartProps } from "./FloorPowerChart.interface";
import { PanelCard } from "@/components/core";
import { formatReading, TRANSLATIONS } from "@/lib";

export function FloorPowerChart({ locale, floors, total }: FloorPowerChartProps) {
	const t = TRANSLATIONS[locale].ringkasan;
	const maximum = Math.max(0, ...floors.map((floor) => floor.watts).filter((watts) => watts !== null)) || 1;
	return (
		<PanelCard className="col-span-12 flex min-w-0 flex-col rounded-xl xl:col-span-5">
			<h3 className="text-base font-bold">{t.floorPower}</h3>
			<p className="mt-1 text-xs text-text-secondary">
				{total.estimated ? t.estimate : t.floorReadings} (W)
			</p>
			{!floors.length && <p className="power-empty">{t.noFloors}</p>}
			{floors.map(({ name, watts, estimated, partial, zones }) => (
				<div key={name} className="power-floor mt-4 text-xs">
					<div className="flex justify-between gap-2 font-semibold">
						{name}
						<span className="shrink-0 font-telemetry">
							{estimated && "≈ "}
							{formatReading(watts, locale)} W{partial && watts !== null && ` · ${t.partial}`}
						</span>
					</div>
					<div className="power-track my-1.5 rounded-full" aria-hidden="true">
						<div
							className="h-full rounded-full"
							style={{ width: watts === null ? "0%" : (watts / maximum) * 100 + "%" }}
						/>
					</div>
					{zones.length > 0 && (
						<p className="break-words text-text-secondary">{zones.join(", ")}</p>
					)}
				</div>
			))}
			<div className="mt-4 flex justify-between border-t border-border-subtle pt-3 text-xs font-semibold">
				{t.total}
				<span className="font-telemetry text-overview-accent">
					{total.estimated && "≈ "}
					{formatReading(total.watts, locale)} W{total.partial && total.watts !== null && ` · ${t.partial}`}
				</span>
			</div>
		</PanelCard>
	);
}
