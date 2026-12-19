"use client";
import { useEffect, useState } from "react";
import { isDeviceOnline, lightStatus } from "@/lib";
import { aggregateCommands, commandResult, useBuildingStore } from "@/store";
import type { BuildingDevice, CommandResult } from "@/types";

export function useLightCommand(
	devices: BuildingDevice[],
	target: boolean,
	scope: string,
	emergency: boolean,
) {
	const nodes = useBuildingStore((s) => s.controllerNodes);
	const buildingId = useBuildingStore((s) => s.buildingId);
	const [batch, setBatch] = useState<{
		buildingId: string;
		results: CommandResult[];
	} | null>(null);
	// Keep terminal results even after a later command replaces the device correlation ID.
	useEffect(() => {
		if (!batch) return;
		function reconcile() {
			const state = useBuildingStore.getState();
			setBatch((previous) => {
				if (!previous || previous.buildingId !== state.buildingId) return null;
				if (!previous.results.some((r) => r.commandStatus === "pending")) return previous;
				const devices = new Map(state.devices.map((d) => [d.id, d]));
				let changed = false;
				const results = previous.results.map((result) => {
					if (result.commandStatus !== "pending") return result;
					const current = devices.get(result.deviceId);
					if (current?.category !== "lighting" || current.correlationId !== result.correlationId ||
						current.commandStatus === "pending") return result;
					changed = true;
					return commandResult(current);
				});
				return changed ? { ...previous, results } : previous;
			});
		}
		const unsubscribe = useBuildingStore.subscribe((state, previous) => {
			if (state.buildingId !== previous.buildingId || state.devices !== previous.devices) reconcile();
		});
		reconcile();
		return unsubscribe;
	}, [batch]);
	const batchResult = batch?.buildingId === buildingId ? aggregateCommands(batch.results) : null;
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
		if (!buildingId || !request || changed || state.buildingId !== request.buildingId) return;
		setBatch(null);
		const results = emergency
			? await state.emergencyMasterOff()
			: await state.runLightBatch(request.ids, target);
		if (useBuildingStore.getState().buildingId === buildingId)
			setBatch({ buildingId, results });
	}
	return {
		request,
		changed,
		execute,
		batchResult,
		available: ids.length > 0,
		open: () => setRequest({ ids, buildingId, scope }),
		close: () => setRequest(null),
	};
}
