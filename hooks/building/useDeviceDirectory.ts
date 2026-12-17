"use client";
import { useState } from "react";
import { useBuildingStore, useUiStore } from "@/store";
import { ALL_FLOORS, getDeviceName, getZoneName, isDeviceOnline, TRANSLATIONS } from "@/lib";
import { useDebouncedValue } from "../common";
import type { BuildingDevice, ControllerNode } from "@/types";

export function useDeviceDirectory() {
	const t = TRANSLATIONS[useUiStore((s) => s.locale)];
	const devices = useBuildingStore((s) => s.devices);
	const building = useBuildingStore((s) => s.building);
	const controllers = useBuildingStore((s) => s.controllerNodes);
	const modules = controllers.filter((n) => n.buildingId === building?.id);
	const floor = useBuildingStore((s) => s.selectedFloor),
		setFloor = useBuildingStore((s) => s.setSelectedFloor);
	const [status, setStatus] = useState("all"),
		[query, setQuery] = useState("");
	const search = useDebouncedValue(query.trim().toLowerCase());
	function controller(device: BuildingDevice) {
		return modules.find((m) =>
			[device.nodeCode, device.controllerId].some((id) => id === m.id || id === m.hardwareUid),
		);
	}
	const used = (module: ControllerNode) =>
		devices.filter((d) => controller(d)?.id === module.id).length;
	const rows = devices.map((device) => ({
		device,
		name: getDeviceName(device.id, device.name, t),
		area: getZoneName(device.zone, t),
		online: isDeviceOnline(device, modules),
		module: controller(device),
	}));
	const results = rows.filter(
		(r) =>
			(floor === ALL_FLOORS || r.device.floor === floor) &&
			(status === "all" || status === (r.online ? "online" : "offline")) &&
			[r.name, r.area, r.device.nodeCode, r.device.floor]
				.join(" ")
				.toLowerCase()
				.includes(search),
	);
	return {
		building,
		modules,
		used,
		total: rows.length,
		online: rows.filter((r) => r.online).length,
		results,
		filters: {
			floor,
			setFloor,
			floors: [...new Set([...(building?.floors ?? []), ...devices.map((d) => d.floor)])],
			query,
			setQuery,
			status,
			setStatus,
		},
	};
}
