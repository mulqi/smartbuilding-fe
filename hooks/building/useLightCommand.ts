"use client";
import { useState } from "react";
import { isDeviceOnline, lightStatus } from "@/lib";
import { useBuildingStore } from "@/store";
import type { BuildingDevice } from "@/types";

export function useLightCommand(
	devices: BuildingDevice[],
	target: boolean,
	scope: string,
	emergency: boolean,
) {
	const nodes = useBuildingStore((s) => s.controllerNodes);
	const buildingId = useBuildingStore((s) => s.buildingId);
	const ids = devices
		.filter(
			(d) =>
				d.category === "lighting" &&
				d.isAvailable &&
				(emergency
					? isDeviceOnline(d, nodes)
					: lightStatus(d, nodes) === (target ? "off" : "on")),
		)
		.map((d) => d.id)
		.sort();
	const [request, setRequest] = useState<{
		ids: string[];
		buildingId: string | null;
		scope: string;
	} | null>(null);
	const changed =
		request !== null &&
		(request.buildingId !== buildingId ||
			request.scope !== scope ||
			request.ids.length !== ids.length ||
			ids.some((id, i) => id !== request.ids[i]));
	async function execute() {
		const state = useBuildingStore.getState();
		if (!request || changed || state.buildingId !== request.buildingId) return;
		if (emergency) return state.emergencyMasterOff();
		await Promise.all(request.ids.map((id) => state.toggleDevice(id, target, false)));
		if (useBuildingStore.getState().buildingId === buildingId)
			void state.refreshTelemetrySummary();
	}
	return {
		request,
		changed,
		execute,
		available: ids.length > 0,
		open: () => setRequest({ ids, buildingId, scope }),
		close: () => setRequest(null),
	};
}
