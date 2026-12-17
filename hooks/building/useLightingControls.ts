"use client";

import { useState } from "react";
import {
	ALL_FLOORS,
	ALL_ZONES,
	getDeviceName,
	getZoneName,
	interpolate,
	lightStatus,
	TRANSLATIONS,
} from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import { useFilteredDevices } from "./useFilteredDevices";

export function useLightingControls() {
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState("all");
	const locale = useUiStore((s) => s.locale);
	const t = TRANSLATIONS[locale];
	const building = useBuildingStore((s) => s.building);
	const devices = useBuildingStore((s) => s.devices);
	const nodes = useBuildingStore((s) => s.controllerNodes);
	const floor = useBuildingStore((s) => s.selectedFloor);
	const zone = useBuildingStore((s) => s.selectedZone);
	const setFloor = useBuildingStore((s) => s.setSelectedFloor);
	const setZone = useBuildingStore((s) => s.setSelectedZone);
	const lights = devices.filter((d) => d.category === "lighting");
	const floors = [...new Set([...(building?.floors ?? []), ...lights.map((d) => d.floor)])];
	const zones = [
		...new Set(
			lights.filter((d) => floor === ALL_FLOORS || d.floor === floor).map((d) => d.zone),
		),
	];
	const search = query.trim().toLowerCase();
	const results = useFilteredDevices("lighting").filter(
		(d) =>
			(status === "all" || lightStatus(d, nodes) === status) &&
			[getDeviceName(d.id, d.name, t), getZoneName(d.zone, t), d.floor, d.nodeCode]
				.join(" ")
				.toLowerCase()
				.includes(search),
	);
	const on = results.filter((d) => lightStatus(d, nodes) === "on");
	const off = results.filter((d) => lightStatus(d, nodes) === "off");
	const area = [
		building?.code,
		floor === ALL_FLOORS ? t.floors.all : floor,
		zone === ALL_ZONES ? t.zones.all : getZoneName(zone, t),
	]
		.filter(Boolean)
		.join(" · ");
	const [busy, setBusy] = useState(false);
	async function switchArea(target: boolean) {
		const selected = target ? off : on;
		const action = target ? t.zones.turnAllOn : t.zones.turnAllOff;
		if (
			busy ||
			!selected.length ||
			!window.confirm(
				interpolate(t.lightingPage.confirm, { action, area, count: selected.length }),
			)
		)
			return;
		setBusy(true);
		const { toggleDevice, refreshTelemetrySummary, buildingId } = useBuildingStore.getState();
		try {
			await Promise.all(selected.map((d) => toggleDevice(d.id, target, false)));
			if (useBuildingStore.getState().buildingId === buildingId) void refreshTelemetrySummary();
		} finally {
			setBusy(false);
		}
	}
	return {
		t,
		building,
		query,
		setQuery,
		status,
		setStatus,
		floors,
		floor,
		setFloor,
		zones,
		zone,
		setZone,
		results,
		on: on.length,
		off: off.length,
		area,
		busy,
		switchArea,
	};
}
export type LightingControls = ReturnType<typeof useLightingControls>;
