"use client";

import type { BuildingAreasProps } from "./BuildingAreas.interface";
import { useBuildingPhotos } from "@/hooks";
import { BuildingPhoto } from "@/components/core";
import { ALL_FLOORS, formatReading, interpolate, TRANSLATIONS } from "@/lib";
import { useBuildingStore } from "@/store";
import { OverviewSection } from "../OverviewSection";

export function BuildingAreas({ locale, metrics }: BuildingAreasProps) {
	const { building, floors, total } = metrics;
	const { photos } = useBuildingPhotos(building?.id);
	const selected = useBuildingStore((state) => state.selectedFloor);
	const select = useBuildingStore((state) => state.setSelectedFloor);
	const { ringkasan: t, floors: labels } = TRANSLATIONS[locale];
	const areas = [
		{
			...total,
			name: ALL_FLOORS,
			title: building?.code ?? labels.all,
			detail: building?.name,
			image: "",
		},
		...floors.map(({ name, zones, ...counts }) => ({
			...counts,
			name,
			title: name,
			detail: zones.join(", "),
			image: name,
		})),
	];
	return (
		<OverviewSection locale={locale} label="location" title={t.areas}>
			<div className="grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] items-stretch gap-4">
				{areas.map(({ name, title, detail, image, watts, estimated, partial, on, count }) => (
					<button
						key={name}
						type="button"
						aria-pressed={selected === name}
						onClick={() => select(name)}
						className="flex min-w-0 flex-col items-stretch rounded-xl border border-border-subtle bg-bg-surface p-2.5 text-left hover:border-overview-accent aria-pressed:border-overview-accent"
					>
						<BuildingPhoto
							floor={image}
							photo={Object.hasOwn(photos, image) ? photos[image] : undefined}
							className="mb-2"
						/>
						<span className="block break-words text-sm font-semibold">{title}</span>
						<span className="block break-words text-xs text-text-secondary">{detail}</span>
						<span className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 pt-2 font-telemetry text-xs">
							<span className="text-overview-accent">
								{interpolate(t.lightCount, { on, count })}
							</span>
							<span className="whitespace-nowrap" title={estimated ? t.estimate : undefined}>
								{estimated && "≈ "}
								{formatReading(watts, locale)} W{partial && watts !== null && ` · ${t.partial}`}
							</span>
						</span>
					</button>
				))}
			</div>
		</OverviewSection>
	);
}
