"use client";

import type { BuildingAreasProps } from "./BuildingAreas.interface";
import { useBuildingPhotos } from "@/hooks";
import { defaultBuildingPhoto } from "@/lib";
import Image from "next/image";
import { ALL_FLOORS, formatReading, interpolate, TRANSLATIONS } from "@/lib";
import { useBuildingStore } from "@/store";
import { OverviewSection } from "../OverviewSection";

export function BuildingAreas({ locale, metrics }: BuildingAreasProps) {
	const { building, floors, total } = metrics;
	const photos = useBuildingPhotos(building?.id);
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
			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				{areas.map(({ name, title, detail, image, watts, estimated, on, count }) => (
					<button
						key={name}
						type="button"
						aria-pressed={selected === name}
						onClick={() => select(name)}
						className="min-w-0 rounded-xl border border-border-subtle bg-bg-surface p-2.5 text-left hover:border-overview-accent aria-pressed:border-overview-accent"
					>
						<span className="mb-2 block overflow-hidden rounded-md bg-bg-elevated">
							<Image
								src={
									Object.hasOwn(photos, image)
										? photos[image]
										: defaultBuildingPhoto(building?.id ?? "", image)
								}
								width={320}
								height={144}
								alt=""
								className="h-24 w-full object-contain"
							/>
						</span>
						<span className="block truncate text-sm font-semibold">{title}</span>
						<span className="block h-5 truncate text-xs text-text-secondary">{detail}</span>
						<span className="mt-1 flex flex-wrap justify-between gap-1 font-telemetry text-xs">
							<span className="text-overview-accent">
								{interpolate(t.lightCount, { on, count })}
							</span>
							<span title={estimated ? t.estimate : undefined}>
								{estimated && "≈ "}
								{formatReading(watts, locale)} W
							</span>
						</span>
					</button>
				))}
			</div>
		</OverviewSection>
	);
}
