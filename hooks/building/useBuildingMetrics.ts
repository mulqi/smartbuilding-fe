"use client";

import { useMemo } from "react";
import { groupDevicesByFloor, summarizeLights } from "@/lib";
import { useBuildingStore } from "@/store";
import type { SwitchableDevice } from "@/types";

export function useBuildingMetrics() {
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
			const zones = [...new Set(devices.map((light) => light.zone))];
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
	}, [building, devices, entries, measured, updatedAt]);
}

export type BuildingMetrics = ReturnType<typeof useBuildingMetrics>;
