"use client";

import { useMemo } from "react";
import { Power, Radio } from "lucide-react";
import { Button, PanelCard, Select } from "@/components/core";
import { ALL_FLOORS, ALL_ZONES, getZoneName, interpolate, TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { SwitchableDevice } from "@/types";
import type { ZoneMasterControlProps } from "./ZoneMasterControl.interface";

export function ZoneMasterControl({
	floor,
	scope = "lights",
}: ZoneMasterControlProps) {
	const devices = useBuildingStore((state) => state.devices);
	const controllerNodes = useBuildingStore((state) => state.controllerNodes);
	const selectedFloor = useBuildingStore((state) => state.selectedFloor);
	const selectedZone = useBuildingStore((state) => state.selectedZone);
	const setSelectedZone = useBuildingStore((state) => state.setSelectedZone);
	const masterFloorOff = useBuildingStore((state) => state.masterFloorOff);
	const toggleDevice = useBuildingStore((state) => state.toggleDevice);
	const refreshTelemetrySummary = useBuildingStore(
		(state) => state.refreshTelemetrySummary,
	);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const effectiveFloor =
		floor ??
		(selectedFloor === ALL_FLOORS
			? undefined
			: selectedFloor);
	const zones = useMemo(
		() =>
			Array.from(
				new Set(
					devices
						.filter(
							(device) =>
								effectiveFloor === undefined || device.floor === effectiveFloor,
						)
						.map((device) => device.zone),
				),
			),
		[devices, effectiveFloor],
	);
	const scopedDevices = useMemo(
		() =>
			devices.filter(
				(device) =>
					(effectiveFloor === undefined || device.floor === effectiveFloor) &&
					(selectedZone === ALL_ZONES || device.zone === selectedZone),
			),
		[devices, effectiveFloor, selectedZone],
	);
	const lighting = useMemo(
		() =>
			scopedDevices.filter(
				(device): device is SwitchableDevice =>
					device.category === "lighting" && device.isAvailable,
			),
		[scopedDevices],
	);
	const onlineLighting = useMemo(
		() =>
			lighting.filter((device) => {
				const controllerId = device.controllerId ?? device.nodeCode;
				const parentNode = controllerNodes.find(
					(node) =>
						node.id === controllerId ||
						node.hardwareUid === controllerId ||
						node.id === device.nodeCode ||
						node.hardwareUid === device.nodeCode,
				);
				return device.isOnline && parentNode?.isOnline !== false;
			}),
		[controllerNodes, lighting],
	);
	const count = scope === "devices" ? scopedDevices.length : lighting.length;
	const countLabel = scope === "devices" ? t.zones.deviceCount : t.zones.count;
	const setAll = async (target: boolean) => {
		if (!target && selectedZone === ALL_ZONES) {
			await masterFloorOff(effectiveFloor);
			return;
		}
		await Promise.all(
			onlineLighting.map((device) => toggleDevice(device.id, target, false)),
		);
		if (onlineLighting.length) void refreshTelemetrySummary();
	};

	return (
		<PanelCard className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
			<div className="flex items-center gap-3">
				<span className="flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-bg-elevated text-text-secondary">
					<Radio size={17} strokeWidth={1.75} />
				</span>
				<div>
					<p className="text-sm font-medium">{t.zones.title}</p>
					<p className="mt-1 text-xs text-text-muted">
						{interpolate(countLabel, { count })}
					</p>
				</div>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<Select
					options={[
						{ value: ALL_ZONES, label: t.zones.all },
						...zones.map((item) => ({
							value: item,
							label: getZoneName(item, t),
						})),
					]}
					value={selectedZone}
					onChange={setSelectedZone}
					aria-label={t.zones.select}
					className="h-9 min-w-37.5 shrink-0 whitespace-nowrap bg-bg-primary px-3 text-xs"
				/>
				<Button
					size="sm"
					disabled={!onlineLighting.length}
					className="shrink-0 whitespace-nowrap"
					onClick={() => void setAll(true)}
				>
					<Power size={14} /> {t.zones.turnAllOn}
				</Button>
				<Button
					size="sm"
					variant="danger"
					disabled={!onlineLighting.length}
					className="shrink-0 whitespace-nowrap"
					onClick={() => void setAll(false)}
				>
					{t.zones.turnAllOff}
				</Button>
			</div>
		</PanelCard>
	);
}
