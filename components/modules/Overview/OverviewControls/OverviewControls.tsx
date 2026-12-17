"use client";

import type { OverviewControlsProps } from "./OverviewControls.interface";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/core";
import { useFilteredDevices, useReconciliationTimestamp } from "@/hooks";
import { TRANSLATIONS } from "@/lib";
import { useAuthStore } from "@/store";
import { AddDeviceModal, FloorDeviceGrid, ZoneMasterControl } from "../../Devices";
import { SubsystemCards } from "../SubsystemCards";

export function OverviewControls({ locale }: OverviewControlsProps) {
	const [addDeviceOpen, setAddDeviceOpen] = useState(false);
	const role = useAuthStore((state) => state.adminUser?.role);
	const t = TRANSLATIONS[locale];
	const devices = useFilteredDevices().filter((device) => device.category !== "cctv");
	const reconciliationTimestamp = useReconciliationTimestamp();

	return (
		<>
			<section className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="min-w-0 flex-1">
						<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
							<h2 className="text-sm font-medium uppercase tracking-wider text-text-secondary">
								{t.overview.systemsOverview}
							</h2>
							<p className="font-mono text-xs text-text-muted">
								{reconciliationTimestamp}
							</p>
						</div>
						<p className="mt-1 text-xs text-text-muted">
							{t.overview.systemsOverviewDetail}
						</p>
					</div>
					{role !== "OPERATOR" && (
						<Button
							type="button"
							variant="primary"
							size="sm"
							onClick={() => setAddDeviceOpen(true)}
							className="shrink-0"
						>
							<Plus size={16} strokeWidth={1.75} />
							{t.addDevice.addButton}
						</Button>
					)}
				</div>
				<SubsystemCards locale={locale} />
				<ZoneMasterControl scope="devices" />
				<FloorDeviceGrid devices={devices} countLabel={t.floorSections.deviceCount} />
			</section>
			<AddDeviceModal
				open={addDeviceOpen}
				onClose={() => setAddDeviceOpen(false)}
			/>
		</>
	);
}
