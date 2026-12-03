"use client";

import { useEffect, useMemo, useState } from "react";
import { Command } from "cmdk";
import {
	ArrowDownToLine,
	Building2,
	Check,
	Lightbulb,
	Search,
} from "lucide-react";
import {
	ALL_FLOORS,
	getDeviceName,
	getSystemName,
	getZoneName,
	TRANSLATIONS,
} from "@/lib";
import { useDebouncedValue } from "@/hooks";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { SwitchableDevice, SystemCategory } from "@/types";
import type { CommandPaletteProps } from "./CommandPalette.interface";

const upcoming: SystemCategory[] = ["hvac", "cctv", "access"];
const EMPTY_FLOORS: string[] = [];

export function CommandPalette({ className }: CommandPaletteProps) {
	const isOpen = useUiStore((state) => state.commandPalette.isOpen);
	const setOpen = useUiStore((state) => state.setCommandPaletteOpen);
	const toggleCommandPalette = useUiStore(
		(state) => state.toggleCommandPalette,
	);
	const openComingSoonModal = useUiStore((state) => state.openComingSoonModal);
	const devices = useBuildingStore((state) => state.devices);
	const buildingFloors = useBuildingStore(
		(state) => state.building?.floors ?? EMPTY_FLOORS,
	);
	const buildings = useBuildingStore((state) => state.buildings);
	const activeBuildingId = useBuildingStore((state) => state.buildingId);
	const setActiveBuilding = useBuildingStore((state) => state.setActiveBuilding);
	const setSelectedFloor = useBuildingStore((state) => state.setSelectedFloor);
	const toggleDevice = useBuildingStore((state) => state.toggleDevice);
	const adminUser = useAuthStore((state) => state.adminUser);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const [query, setQuery] = useState("");
	const debouncedQuery = useDebouncedValue(query);
	const normalizedQuery = debouncedQuery.trim().toLowerCase();

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				toggleCommandPalette();
			}
			if (event.key === "Escape") setOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [setOpen, toggleCommandPalette]);

	const lights = useMemo(
		() =>
			devices.filter(
				(device): device is SwitchableDevice =>
					device.category === "lighting" &&
					`${device.nodeCode} ${device.name} ${getDeviceName(device.id, device.name, t)} ${device.zone} ${getZoneName(device.zone, t)}`
						.toLowerCase()
					.includes(normalizedQuery),
			),
		[devices, normalizedQuery, t],
	);
	const matchingBuildings = useMemo(
		() =>
			buildings.filter((building) =>
				`${building.code} ${building.name}`
					.toLowerCase()
					.includes(normalizedQuery),
			),
		[buildings, normalizedQuery],
	);
	const matchingFloors = useMemo(
		() => {
			const floors = [
				ALL_FLOORS,
				...new Set([
					...buildingFloors,
					...devices.map((device) => device.floor),
				]),
			];
			return floors.filter((floor) => {
				const label = floor === ALL_FLOORS ? t.floors.all : floor;
				return `floor ${label}`.toLowerCase().includes(normalizedQuery);
			});
		},
		[buildingFloors, devices, normalizedQuery, t.floors.all],
	);
	const matchingUpcoming = useMemo(
		() =>
			upcoming.filter((category) =>
				`${t.categories[category]} ${getSystemName(category, t)}`
					.toLowerCase()
					.includes(normalizedQuery),
			),
		[normalizedQuery, t],
	);

	const selectUpcoming = (category: SystemCategory) => {
		openComingSoonModal({
			title: getSystemName(category, t),
			category,
			note: t.comingSoon.notes[category],
		});
		setOpen(false);
	};

	return (
		<Command.Dialog
			shouldFilter={false}
			open={isOpen}
			onOpenChange={(open) => {
				setOpen(open);
				if (open) setQuery("");
			}}
			label={t.commandPalette.label}
			className={`fixed left-1/2 top-[18vh] z-60 w-[min(560px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-lg border border-border-subtle bg-bg-surface shadow-none ${className ?? ""}`}
		>
			<div className="flex items-center gap-3 border-b border-border-subtle px-4">
				<Search className="h-4 w-4 text-text-muted" strokeWidth={1.75} />
				<Command.Input
					value={query}
					onValueChange={setQuery}
					placeholder={t.commandPalette.placeholder}
					className="h-12 w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
				/>
				<kbd className="rounded border border-border-subtle px-1.5 py-0.5 text-[10px] text-text-muted">
					{t.commandPalette.escape}
				</kbd>
			</div>
			<Command.List className="max-h-[min(420px,60vh)] overflow-y-auto p-2">
				<Command.Empty className="px-3 py-8 text-center text-sm text-text-muted">
					{t.commandPalette.noMatches}
				</Command.Empty>
				{adminUser?.role === "SUPER_ADMIN" && (
					<Command.Group
						heading={t.commandPalette.buildings}
						className="px-1 py-2 text-[10px] font-semibold tracking-widest text-text-muted **:[[cmdk-group-items]]:mt-2"
					>
						{matchingBuildings.map((building) => (
							<Command.Item
								key={building.id}
								value={`building ${building.code} ${building.name}`}
								onSelect={() => {
									void setActiveBuilding(building.id);
									setOpen(false);
								}}
								className="flex cursor-pointer items-center justify-between gap-3 rounded px-3 py-2.5 text-sm text-text-secondary aria-selected:bg-bg-elevated aria-selected:text-text-primary"
							>
								<span className="flex min-w-0 items-center gap-3">
									<Building2 size={16} className="shrink-0" strokeWidth={1.75} />
									<span className="truncate">
										<span className="font-telemetry text-xs text-text-muted">
											{building.code}
										</span>{" "}
										{building.name}
									</span>
								</span>
								{building.id === activeBuildingId && (
									<span className="flex shrink-0 items-center gap-1 text-[10px] text-signal-emerald">
										<Check size={13} strokeWidth={1.75} />
										{t.commandPalette.active}
									</span>
								)}
							</Command.Item>
						))}
					</Command.Group>
				)}
				<Command.Group
					heading={t.commandPalette.floors}
					className="px-1 py-2 text-[10px] font-semibold tracking-widest text-text-muted **:[[cmdk-group-items]]:mt-2"
				>
					{matchingFloors.map((floor) => (
						<Command.Item
							key={floor}
							value={`floor ${floor === ALL_FLOORS ? t.floors.all : floor}`}
							onSelect={() => {
								setSelectedFloor(floor);
								setOpen(false);
							}}
							className="flex cursor-pointer items-center gap-3 rounded px-3 py-2.5 text-sm text-text-secondary aria-selected:bg-bg-elevated aria-selected:text-text-primary"
						>
							<Building2 size={16} strokeWidth={1.75} />{" "}
							{floor === ALL_FLOORS ? t.floors.all : floor}
						</Command.Item>
					))}
				</Command.Group>
				<Command.Group
					heading={t.commandPalette.lightingNodes}
					className="px-1 py-2 text-[10px] font-semibold tracking-widest text-text-muted **:[[cmdk-group-items]]:mt-2"
				>
					{lights.map((device) => (
						<Command.Item
							key={device.id}
							value={`${device.nodeCode} ${device.name} ${getDeviceName(device.id, device.name, t)} ${device.zone} ${getZoneName(device.zone, t)}`}
							onSelect={() => {
								void toggleDevice(device.id);
								setOpen(false);
							}}
							className="flex cursor-pointer items-center justify-between gap-3 rounded px-3 py-2.5 text-sm text-text-secondary aria-selected:bg-bg-elevated aria-selected:text-text-primary"
						>
							<span className="flex min-w-0 items-center gap-3">
								<Lightbulb size={16} strokeWidth={1.75} />
								<span className="truncate">
									{getDeviceName(device.id, device.name, t)}{" "}
									<span className="font-telemetry text-xs text-text-muted">
										{device.nodeCode}
									</span>
								</span>
							</span>
							<span className="flex shrink-0 items-center gap-2 text-xs text-text-muted">
								<ArrowDownToLine size={13} />{" "}
								{device.targetState
									? t.commandPalette.turnOff
									: t.commandPalette.turnOn}
							</span>
						</Command.Item>
					))}
				</Command.Group>
				<Command.Group
					heading={t.commandPalette.phase2Systems}
					className="px-1 py-2 text-[10px] font-semibold tracking-widest text-text-muted **:[[cmdk-group-items]]:mt-2"
				>
					{matchingUpcoming.map((category) => (
						<Command.Item
							key={category}
							value={`${t.categories[category]} ${getSystemName(category, t)}`}
							onSelect={() => selectUpcoming(category)}
							className="cursor-pointer rounded px-3 py-2.5 text-sm text-text-secondary aria-selected:bg-bg-elevated aria-selected:text-text-primary"
						>
							{getSystemName(category, t)}
						</Command.Item>
					))}
				</Command.Group>
			</Command.List>
		</Command.Dialog>
	);
}
