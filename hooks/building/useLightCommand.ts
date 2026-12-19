"use client";
import { useEffect, useState } from "react";
import { isDeviceOnline, lightStatus } from "@/lib";
import { aggregateCommands, commandResult, useBuildingStore } from "@/store";
import type { BuildingDevice, CommandResult, ControllerNode } from "@/types";

function canRetry(device: BuildingDevice, result: CommandResult, nodes: ControllerNode[]) {
	return device.category === "lighting" && device.isAvailable && isDeviceOnline(device, nodes) &&
		device.targetState === result.targetState && device.correlationId === result.correlationId &&
		(device.commandStatus === "failed" || device.commandStatus === "timeout");
}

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
		scope: string;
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
					if (current?.category !== "lighting" || current.correlationId !== result.correlationId) {
						// The attempt disappeared before confirmation. Never retry its replacement.
						changed = true;
						return { ...result, ok: false, commandStatus: "failed" as const };
					}
					if (current.commandStatus === "pending") return result;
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
	const batchResult = batch?.buildingId === buildingId && batch.scope === scope
		? aggregateCommands(batch.results) : null;
	const failures = new Set(batchResult?.failedDeviceIds);
	const retryIds = (batch?.results ?? [])
		.filter((result) => {
			if (!failures.has(result.deviceId)) return false;
			const device = devices.find((d) => d.id === result.deviceId);
			return device && canRetry(device, result, nodes);
		})
		.map((result) => result.deviceId)
		.sort();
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
		retry: boolean;
		ids: string[];
		buildingId: string | null;
		scope: string;
	} | null>(null);
	const selection = request?.retry ? retryIds : ids;
	const changed =
		request !== null &&
		(request.buildingId !== buildingId ||
			request.scope !== scope ||
			request.ids.length !== selection.length ||
			selection.some((id, i) => id !== request.ids[i]));
	async function execute() {
		const state = useBuildingStore.getState();
		if (!buildingId || !request || changed || state.buildingId !== request.buildingId) return;
		if (!request.ids.length) return;
		if (request.retry) {
			const current = new Map(state.devices.map((device) => [device.id, device]));
			const attempts = new Map(batch?.results.map((result) => [result.deviceId, result]));
			const valid = request.ids.every((id) => {
				const device = current.get(id);
				const result = attempts.get(id);
				return device && result && result.targetState === target && canRetry(device, result, state.controllerNodes);
			});
			if (!valid) return;
		}
		// Emergency retries must not resend OFF to the entire building.
		const results = emergency && !request.retry
			? await state.emergencyMasterOff()
			: await state.runLightBatch(request.ids, target);
		if (useBuildingStore.getState().buildingId !== buildingId) return;
		setBatch((previous) => {
			if (!request.retry || !previous) return { buildingId, scope, results };
			const replacements = new Map(results.map((result) => [result.deviceId, result]));
			return { buildingId, scope, results: previous.results.map((r) => replacements.get(r.deviceId) ?? r) };
		});
	}
	return {
		request,
		changed,
		execute,
		batchResult,
		available: ids.length > 0,
		open: () => setRequest({ ids, buildingId, scope, retry: false }),
		retryIds,
		openRetry: () => setRequest({ ids: retryIds, buildingId, scope, retry: true }),
		close: () => setRequest(null),
	};
}
