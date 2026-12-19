"use client";

import { useMemo } from "react";
import { getZoneName, groupDevicesByFloor, summarizeLights, meterMetrics, summarizeEnergy, TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { SwitchableDevice } from "@/types";

export function useBuildingMetrics() {
	const locale = useUiStore((state) => state.locale);
	const devices = useBuildingStore((state) => state.devices);
	const building = useBuildingStore((state) => state.building);
	const entries = useBuildingStore((state) => state.telemetrySummary);
	const summary = useBuildingStore((state) => state.overviewSummary);
	const meters = useBuildingStore((state) => state.metersByNode);
	const nodeCount = useBuildingStore((state) => state.controllerNodes.length);
	const failed = useBuildingStore((state) => state.telemetrySummaryFailed);
	const lastSyncedAt = useBuildingStore((state) => state.lastSyncedAt);
	const telemetryUpdatedAt = useBuildingStore((state) => state.telemetryUpdatedAt);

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
		const meter = meterMetrics(Object.values(meters), summary, nodeCount);
		const energy = summarizeEnergy(entries);
		return {
			building, total, floors,
			...meter,
			telemetryUpdatedAt: meter.sampledAt ?? telemetryUpdatedAt,
			lastSyncedAt,
			...energy,
			energyStale: energy.energyStale || failed,
		};
	}, [building, devices, entries, summary, meters, nodeCount, failed, telemetryUpdatedAt, lastSyncedAt, locale]);
}

export type BuildingMetrics = ReturnType<typeof useBuildingMetrics>;
