"use client";

import { Command, Menu, Siren } from "lucide-react";
import { FLOORS, getFloorLabel, TRANSLATIONS, type FloorFilter } from "@/lib";
import { realtimeService } from "@/services";
import { useBuildingStore, useUiStore } from "@/store";
import {
	Button,
	LanguageSwitcher,
	ThemeSwitcher,
} from "@/components/core";
import type { TopbarProps } from "./Topbar.interface";

export function Topbar({ className }: TopbarProps) {
	const brokerStatus = realtimeService.getBrokerStatus();
	const brokerOnline = brokerStatus === "connected";
	const selectedFloor = useBuildingStore((state) => state.selectedFloor);
	const setSelectedFloor = useBuildingStore((state) => state.setSelectedFloor);
	const emergencyMasterOff = useBuildingStore(
		(state) => state.emergencyMasterOff,
	);
	const toggleCommandPalette = useUiStore(
		(state) => state.toggleCommandPalette,
	);
	const toggleMobileSidebar = useUiStore((state) => state.toggleMobileSidebar);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];

	return (
		<header
			className={`flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border-subtle bg-bg-primary px-3 md:px-6 xl:gap-3 ${className ?? ""}`}
		>
			<div className="flex min-w-0 items-center gap-2 xl:gap-3">
				<button
					type="button"
					aria-label={t.topbar.openNavigation}
					onClick={toggleMobileSidebar}
					className="inline-flex h-9 w-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-border-subtle bg-bg-surface text-text-secondary hover:bg-bg-elevated hover:text-text-primary md:hidden"
				>
					<Menu size={17} strokeWidth={1.75} />
				</button>
				<label className="sr-only" htmlFor="floor-select">
					{t.topbar.selectedFloor}
				</label>
				<select
					id="floor-select"
					value={selectedFloor}
					onChange={(event) =>
						setSelectedFloor(event.target.value as FloorFilter)
					}
					className="h-9 min-w-25 shrink-0 whitespace-nowrap rounded-md border border-border-subtle bg-bg-surface px-2.5 text-xs text-text-primary outline-none focus:border-border-active md:min-w-28 md:px-3"
				>
					{FLOORS.map((floor) => (
						<option key={floor} value={floor}>
							{getFloorLabel(floor, t)}
						</option>
					))}
				</select>
				<button
					type="button"
					onClick={toggleCommandPalette}
					className="hidden h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-border-subtle bg-bg-surface px-2.5 text-xs text-text-muted hover:border-border-active hover:text-text-secondary sm:inline-flex xl:px-3"
				>
					<Command size={14} strokeWidth={1.75} />
					<span className="hidden xl:inline">{t.topbar.quickCommand}</span>
					<kbd className="ml-2 hidden rounded border border-border-subtle px-1.5 py-0.5 font-telemetry text-[9px] xl:inline">
						{t.topbar.ctrlK}
					</kbd>
				</button>
			</div>
			<div className="flex shrink-0 items-center gap-2 xl:gap-3">
				<div
					role="status"
					aria-label={
						brokerOnline ? t.topbar.brokerOnline : t.topbar.brokerOffline
					}
					className="hidden shrink-0 items-center gap-2 whitespace-nowrap md:flex"
				>
					<span
						aria-hidden="true"
						className={`h-2 w-2 rounded-full ${
							brokerOnline ? "bg-emerald-500/85" : "bg-red-600/80"
						}`}
					/>
					<span className="font-mono text-xs tracking-wide text-[var(--text-secondary)]">
						<span className="md:inline xl:hidden">
							{brokerOnline
								? t.topbar.brokerCompactOnline
								: t.topbar.brokerCompactOffline}
						</span>
						<span className="hidden xl:inline">
							{brokerOnline ? t.topbar.brokerOnline : t.topbar.brokerOffline}
						</span>
					</span>
				</div>
				<LanguageSwitcher className="shrink-0 whitespace-nowrap" />
				<ThemeSwitcher className="shrink-0 whitespace-nowrap" />
				<Button
					size="sm"
					variant="danger"
					aria-label={t.topbar.emergencyMasterOff}
					onClick={() => void emergencyMasterOff()}
					className="h-9 w-9 shrink-0 whitespace-nowrap px-0 text-[11px] md:w-auto md:gap-1.5 md:px-3"
				>
					<Siren size={14} strokeWidth={1.75} />
					<span className="hidden md:inline xl:hidden">
						{t.topbar.emergencyShort}
					</span>
					<span className="hidden xl:inline">
						{t.topbar.emergencyMasterOff}
					</span>
				</Button>
			</div>
		</header>
	);
}
