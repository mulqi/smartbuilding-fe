"use client";

import type { FloorDeviceGridProps } from "./FloorDeviceGrid.interface";
import { ALL_FLOORS, groupDevicesByFloor, interpolate } from "@/lib";
import { useBuildingStore } from "@/store";
import { DeviceGrid } from "../DeviceGrid";

const EMPTY_FLOORS: string[] = [];

export function FloorDeviceGrid({ devices, countLabel }: FloorDeviceGridProps) {
	const selectedFloor = useBuildingStore((state) => state.selectedFloor);
	const buildingFloors = useBuildingStore(
		(state) => state.building?.floors ?? EMPTY_FLOORS,
	);
	const floorGroups: [string, typeof devices][] =
		selectedFloor === ALL_FLOORS
			? groupDevicesByFloor(devices, buildingFloors)
			: [[selectedFloor, devices]];

	if (!floorGroups.length) return <DeviceGrid devices={devices} />;

	return (
		<>
			{floorGroups.map(([floor, floorDevices]) => (
				<section key={floor}>
					<div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2">
						<h3 className="text-xs font-mono uppercase tracking-wider text-text-secondary">
							{floor}
						</h3>
						<span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
							{interpolate(countLabel, {
								count: floorDevices.length,
							})}
						</span>
					</div>
					<DeviceGrid devices={floorDevices} />
				</section>
			))}
		</>
	);
}
