"use client";

import { useMemo } from "react";
import { getZoneName, groupDevicesByFloor, summarizeLights, TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { SwitchableDevice } from "@/types";

export function useBuildingMetrics() {
	const locale = useUiStore((state) => state.locale);
	const devices = useBuildingStore((state) => state.devices);
	const building = useBuildingStore((state) => state.building);
	const entries = useBuildingStore((state) => state.telemetrySummary);
	const measured = useBuildingStore((state) => state.overviewSummary?.totalCurrentWatts);
	const updatedAt = useBuildingStore((state) => state.telemetryUpdatedAt);

	return useMemo(() => {
		const lights = devices.filter(
			(device): device is SwitchableDevice => device.category === "lighting",
		);
		const grouped = new Map(groupDevicesByFloor(lights, building?.floors));
		const names = new Set([...(building?.floors ?? []), ...grouped.keys()]);
		const floors = Array.from(names, (name) => {
			const devices = grouped.get(name) ?? [];
			const areas = devices
				.map((light) => light.zone?.trim())
				.filter((zone) => zone && !/^test$/i.test(zone))
				.map((zone) => getZoneName(zone, TRANSLATIONS[locale]));
			const zones = [...new Set(areas)];
			return { name, devices, zones, ...summarizeLights(devices) };
		});
		const total = summarizeLights(lights);
		const energy = entries.filter(({ kWh }) => Number.isFinite(kWh) && kWh >= 0);
		return {
			building,
			total,
			floors,
			updatedAt,
			measured: updatedAt !== null ? measured : undefined,
			energy: energy.length ? energy.reduce((sum, item) => sum + item.kWh, 0) : null,
		};
	}, [building, devices, entries, measured, updatedAt, locale]);
}

export type BuildingMetrics = ReturnType<typeof useBuildingMetrics>;
