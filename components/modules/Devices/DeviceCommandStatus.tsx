"use client";

import { RotateCcw } from "lucide-react";
import { getDeviceName, TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { SwitchableDevice } from "@/types";

export function DeviceCommandStatus({ device, online }: { device: SwitchableDevice; online: boolean }) {
	const toggle = useBuildingStore((state) => state.toggleDevice);
	const t = TRANSLATIONS[useUiStore((state) => state.locale)];
	const status = device.commandStatus;
	if (status === "pending") {
		return <span role="status" className="text-xs overview-warning">{t.lightCommand.awaiting}</span>;
	}
	if (status !== "failed" && status !== "timeout") return null;
	return (
		<div className="my-1 flex flex-wrap items-center gap-2 text-xs">
			<span role="status" title={device.errorMessage} className="text-signal-crimson">
				{t.lightCommand[status]}
			</span>
			<button
				type="button"
				className="inline-flex items-center gap-1 rounded px-1 py-1 font-medium text-overview-accent hover:bg-bg-elevated disabled:opacity-50"
				aria-label={`${t.lightCommand.retry} · ${getDeviceName(device.id, device.name, t)}`}
				disabled={!online}
				onClick={() => void toggle(device.id, device.targetState)}
			>
				<RotateCcw aria-hidden="true" size={13} />
				{t.lightCommand.retry}
			</button>
		</div>
	);
}
