"use client";
import { useBuildingPermissions } from "@/hooks";

import type { OverviewControlsProps } from "./OverviewControls.interface";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Layers, Power } from "lucide-react";
import { Button, PanelCard, Select } from "@/components/core";
import { ALL_FLOORS, interpolate, TRANSLATIONS } from "@/lib";
import { useBuildingStore } from "@/store";
import { AddDeviceModal, DeviceGrid, LightActionButton } from "../../Devices";
import { OverviewSection } from "../OverviewSection";

export function OverviewControls({ locale, metrics }: OverviewControlsProps) {
	const [adding, setAdding] = useState(false);
	const { manageDevices } = useBuildingPermissions();
	const selected = useBuildingStore((state) => state.selectedFloor);
	const select = useBuildingStore((state) => state.setSelectedFloor);
	const { ringkasan: t, topbar, addDevice } = TRANSLATIONS[locale];
	const { floors } = metrics;
	const area =
		selected === ALL_FLOORS
			? (floors.find((floor) => floor.count) ?? floors[0])
			: floors.find((floor) => floor.name === selected);
	const title = area ? interpolate(t.lightsAt, { floor: area.name }) : t.control;
	return (
		<OverviewSection
			locale={locale}
			label="quick"
			title={title}
			action={
				<div className="flex flex-wrap items-center gap-3 text-xs">
					{manageDevices && (
						<Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
							{addDevice.addButton}
						</Button>
					)}
					<Link
						href="/lighting"
						className="inline-flex h-8 items-center gap-2 rounded-md border border-border-subtle bg-bg-surface px-3 font-medium hover:bg-bg-elevated"
					>
						<ArrowRight size={16} strokeWidth={1.75} />
						{t.showAll}
					</Link>
				</div>
			}
		>
			{area && (
				<PanelCard className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex items-center gap-3">
						<Layers size={18} strokeWidth={1.75} className="text-overview-accent" />
						<div className="text-xs text-text-secondary">
							<h3 className="text-sm font-semibold text-text-primary">{t.control}</h3>
							<p>
								{area.name} · {interpolate(t.lightCount, { on: area.on, count: area.count })}
							</p>
							<p className="overview-warning">{t.warning}</p>
						</div>
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<Select
							aria-label={topbar.selectedFloor}
							value={area.name}
							onChange={select}
							options={floors.map(({ name }) => ({ value: name, label: name }))}
						/>
						<LightActionButton
							action="off"
							devices={area.devices}
							scope={[metrics.building?.code, area.name].filter(Boolean).join(" · ")}
						>
							<Power size={16} strokeWidth={1.75} />
							{t.off}
						</LightActionButton>
					</div>
				</PanelCard>
			)}
			<DeviceGrid devices={area?.devices.slice(0, 3) ?? []} />
			<AddDeviceModal open={adding} onClose={() => setAdding(false)} />
		</OverviewSection>
	);
}
