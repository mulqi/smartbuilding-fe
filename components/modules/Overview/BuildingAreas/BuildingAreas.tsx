"use client";

import type { BuildingAreasProps } from "./BuildingAreas.interface";
import Image from "next/image";
import { ALL_FLOORS, cn, formatReading, interpolate, TRANSLATIONS } from "@/lib";
import { useBuildingStore } from "@/store";
import { OverviewSection } from "../OverviewSection";

export function BuildingAreas({ locale, metrics }: BuildingAreasProps) {
	const { building, floors, total } = metrics;
	const selected = useBuildingStore((state) => state.selectedFloor);
	const select = useBuildingStore((state) => state.setSelectedFloor);
	const { ringkasan: t, floors: labels } = TRANSLATIONS[locale];
	const areas = [
		{
			...total,
			name: ALL_FLOORS,
			title: building?.code ?? labels.all,
			detail: building?.name,
			image: "building",
		},
		...floors.map(({ name, zones, ...counts }, index) => ({
			...counts,
			name,
			title: name,
			detail: zones.join(", "),
			image: /basement|^B\d/i.test(name) ? "basement" : index === 0 ? "lobby" : "office",
		})),
	];
	return (
		<OverviewSection locale={locale} label="location" title={t.areas}>
			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				{areas.map(({ name, title, detail, image, watts, on, count }) => (
					<button
						key={name}
						type="button"
						aria-pressed={selected === name}
						onClick={() => select(name)}
						className="min-w-0 rounded-xl border border-border-subtle bg-bg-surface p-2.5 text-left hover:border-overview-accent aria-pressed:border-overview-accent"
					>
						<span
							className={cn(
								"mb-2 block rounded-md",
								image === "building" ? "bg-signal-emerald/10" : "bg-bg-elevated",
							)}
						>
							<Image
								src={`/images/overview/${image}.png`}
								alt=""
								width={160}
								height={73}
								className="mx-auto"
							/>
						</span>
						<span className="block truncate text-sm font-semibold">{title}</span>
						<span className="block h-5 truncate text-xs text-text-secondary">{detail}</span>
						<span className="mt-1 flex flex-wrap justify-between gap-1 font-telemetry text-xs">
							<span className="text-overview-accent">
								{interpolate(t.lightCount, { on, count })}
							</span>
							<span title={t.estimate}>≈ {formatReading(watts, locale)} W</span>
						</span>
					</button>
				))}
			</div>
		</OverviewSection>
	);
}
