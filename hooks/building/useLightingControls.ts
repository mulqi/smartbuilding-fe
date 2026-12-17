"use client";

import { useState } from "react";
import {
	ALL_FLOORS,
	LIGHT_STATUSES,
	ALL_ZONES,
	getDeviceName,
	getZoneName,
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

	const area = [
		building?.code,
		floor === ALL_FLOORS ? t.floors.all : floor,
		zone === ALL_ZONES ? t.zones.all : getZoneName(zone, t),
	]
		.filter(Boolean)
		.join(" · ");
	const filteredStatus = LIGHT_STATUSES.find((value) => value === status);
	const scope = [
		area,
		query.trim() && `“${query.trim()}”`,
		filteredStatus && t.lightingPage[filteredStatus],
	]
		.filter(Boolean)
		.join(" · ");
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
		area,
		scope,
	};
}
export type LightingControls = ReturnType<typeof useLightingControls>;
