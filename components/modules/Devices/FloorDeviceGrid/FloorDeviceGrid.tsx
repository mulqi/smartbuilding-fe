"use client";
import "./lighting.css";
import { Layers } from "lucide-react";
import {
	groupDevicesByFloor,
	interpolate,
	lightStatus,
	TRANSLATIONS,
	getZoneName,
} from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import { DeviceGrid } from "../DeviceGrid";
import type { FloorDeviceGridProps } from "./FloorDeviceGrid.interface";

export function FloorDeviceGrid({ devices }: FloorDeviceGridProps) {
	const floors = useBuildingStore((s) => s.building?.floors);
	const nodes = useBuildingStore((s) => s.controllerNodes);
	const locale = useUiStore((s) => s.locale);
	const t = TRANSLATIONS[locale];
	if (!devices.length)
		return <DeviceGrid devices={devices} emptyMessage={t.lightingPage.empty} />;
	return groupDevicesByFloor(devices, floors).map(([floor, items]) => {
		const on = items.filter((d) => lightStatus(d, nodes) === "on").length;
		const zones = [...new Set(items.map((d) => getZoneName(d.zone, t)))].join(", ");
		return (
			<section key={floor}>
				<div className="mb-3 flex flex-wrap items-center gap-2">
					<Layers size={16} strokeWidth={1.75} className="text-overview-accent" />
					<h2 className="text-lg font-semibold">{floor}</h2>
					<p className="min-w-0 flex-1 truncate text-xs text-text-secondary" title={zones}>
						{zones}
					</p>
					<span className="status-online rounded-md px-2 py-1 text-xs font-semibold">
						{interpolate(t.ringkasan.lightCount, { on, count: items.length })}
					</span>
				</div>
				<DeviceGrid devices={items} compact />
			</section>
		);
	});
}
