"use client";

import { useEffect, useRef, useState } from "react";
import {
	Building2,
	ChevronDown,
	Command,
	LogOut,
	Menu,
	Power,
	UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { ALL_FLOORS, TRANSLATIONS, type FloorFilter } from "@/lib";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import {
	AccountProfileModal,
	Button,
	LanguageSwitcher,
	Select,
	ThemeSwitcher,
} from "@/components/core";
import type { TopbarProps } from "./Topbar.interface";

function getUniqueFloorNames(floors: string[]): string[] {
	const seen = new Set<string>();
	const uniqueFloors: string[] = [];
	for (const floor of floors) {
		if (typeof floor !== "string") continue;
		const trimmedFloor = floor.trim();
		const normalizedFloor = trimmedFloor.toLowerCase();
		if (
			!trimmedFloor ||
			normalizedFloor === ALL_FLOORS.toLowerCase() ||
			seen.has(normalizedFloor)
		) {
			continue;
		}
		seen.add(normalizedFloor);
		uniqueFloors.push(trimmedFloor);
	}
	return uniqueFloors;
}

export function Topbar({ className }: TopbarProps) {
	const accountMenuRef = useRef<HTMLDivElement>(null);
	const [accountMenuOpen, setAccountMenuOpen] = useState(false);
	const [profileOpen, setProfileOpen] = useState(false);
	const brokerStatus = useBuildingStore((state) => state.connectionStatus);
	const brokerOnline = brokerStatus === "connected";
	const selectedFloor = useBuildingStore((state) => state.selectedFloor);
	const devices = useBuildingStore((state) => state.devices);
	const buildings = useBuildingStore((state) => state.buildings);
	const buildingsLoading = useBuildingStore((state) => state.buildingsLoading);
	const activeBuildingId = useBuildingStore((state) => state.buildingId);
	const setActiveBuilding = useBuildingStore(
		(state) => state.setActiveBuilding,
	);
	const setSelectedFloor = useBuildingStore((state) => state.setSelectedFloor);
	const emergencyMasterOff = useBuildingStore(
		(state) => state.emergencyMasterOff,
	);
	const toggleCommandPalette = useUiStore(
		(state) => state.toggleCommandPalette,
	);
	const toggleMobileSidebar = useUiStore((state) => state.toggleMobileSidebar);
	const adminUser = useAuthStore((state) => state.adminUser);
	const authHasHydrated = useAuthStore((state) => state.hasHydrated);
	const logout = useAuthStore((state) => state.logout);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const accountBuilding =
		adminUser?.building ??
		buildings.find((building) => building.id === adminUser?.buildingId);
	const activeBuilding = buildings.find(
		(building) => building.id === activeBuildingId,
	);
	const buildingSummary =
		adminUser?.role === "SUPER_ADMIN"
			? t.topbar.allBuildings
			: [accountBuilding?.code, accountBuilding?.name, accountBuilding?.address]
					.filter(Boolean)
					.join(" · ") ||
				adminUser?.buildingId ||
				"";
	const roleKey =
		adminUser?.role === "SUPER_ADMIN"
			? "superAdmin"
			: adminUser?.role === "BUILDING_ADMIN"
				? "buildingAdmin"
				: "operator";
	const roleLabel = adminUser ? t.roles[roleKey] : "";
	const initials =
		adminUser?.name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part.charAt(0))
			.join("")
			.toUpperCase() || "GV";

	const availableFloors = getUniqueFloorNames([
		...(activeBuilding?.floors ?? []),
		...devices.map((device) => device.floor),
	]);
	const floorOptions = [
		{ value: ALL_FLOORS, label: t.floors.all },
		...availableFloors.map((floor) => ({ value: floor, label: floor })),
	];
	const renderFloorSelect = (className: string) => (
		<Select
			options={floorOptions}
			value={selectedFloor}
			onChange={(value) => setSelectedFloor(value as FloorFilter)}
			aria-label={t.topbar.selectedFloor}
			className={className}
		/>
	);

	useEffect(() => {
		if (!accountMenuOpen) return;
		const closeOnOutsideClick = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!accountMenuRef.current?.contains(event.target)
			) {
				setAccountMenuOpen(false);
			}
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") setAccountMenuOpen(false);
		};
		document.addEventListener("pointerdown", closeOnOutsideClick);
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			document.removeEventListener("pointerdown", closeOnOutsideClick);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [accountMenuOpen]);

	const handleSignOut = async () => {
		try {
			await logout();
		} catch (error) {
			console.error("Unable to sign out.", error);
			toast.error(t.topbar.signOutFailed);
		} finally {
			setAccountMenuOpen(false);
		}
	};

	return (
		<>
			<header
				className={`flex h-14 shrink-0 items-center justify-between gap-2 overflow-x-clip border-b border-border-subtle bg-bg-primary px-3 md:gap-3 lg:gap-2 lg:px-2 xl:gap-3 xl:px-4 ${className ?? ""}`}
			>
				<div className="flex min-w-0 flex-1 items-center gap-2">
					<button
						type="button"
						aria-label={t.topbar.openNavigation}
						onClick={toggleMobileSidebar}
						className="inline-flex h-9 w-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-border-subtle bg-bg-surface text-text-secondary hover:bg-bg-elevated hover:text-text-primary md:hidden"
					>
						<Menu size={17} strokeWidth={1.75} />
					</button>
					{!authHasHydrated ||
					(adminUser?.role === "SUPER_ADMIN" && buildingsLoading) ? (
						<div
							aria-label={t.topbar.building}
							className="h-9 w-28 shrink-0 animate-pulse rounded-lg border border-border-subtle bg-bg-elevated"
						/>
					) : adminUser?.role === "SUPER_ADMIN" && buildings.length > 0 ? (
						<Select
							options={buildings.map((building) => ({
								value: building.id,
								label: building.code || building.name,
							}))}
							value={activeBuildingId ?? ""}
							onChange={(value) => void setActiveBuilding(value)}
							aria-label={t.topbar.building}
							title={
								activeBuilding
									? `${activeBuilding.code} · ${activeBuilding.name}`
									: t.topbar.building
							}
							className="h-9 w-32.5 max-w-32.5 min-w-0 shrink-0 whitespace-nowrap px-2 text-xs md:w-42.5 md:max-w-42.5 lg:w-40 lg:max-w-50 xl:w-50"
						/>
					) : adminUser?.role === "SUPER_ADMIN" ? (
						<div className="inline-flex h-9 max-w-32.5 shrink-0 items-center rounded-md border border-border-subtle bg-bg-surface px-2 text-xs text-text-secondary md:max-w-42.5 lg:max-w-50">
							{activeBuilding?.code ?? t.topbar.allBuildings}
						</div>
					) : (
						<div
							title={
								accountBuilding
									? `${accountBuilding.code} · ${accountBuilding.name}`
									: t.topbar.building
							}
							className="inline-flex h-9 max-w-32.5 min-w-0 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-border-subtle bg-bg-surface px-2 text-xs text-text-secondary md:max-w-42.5 lg:max-w-50"
						>
							<Building2 size={14} className="shrink-0" strokeWidth={1.75} />
							<span className="truncate">
								{accountBuilding?.code ??
									activeBuilding?.code ??
									adminUser?.buildingId ??
									""}
							</span>
						</div>
					)}
					<div className="hidden shrink-0 md:block">
						{renderFloorSelect(
							"h-9 min-w-[135px] max-w-[160px] shrink-0 whitespace-nowrap px-2.5 text-xs",
						)}
					</div>
					<button
						type="button"
						aria-label={`${t.topbar.search} (${t.topbar.commandShortcut})`}
						title={`${t.topbar.search} (${t.topbar.commandShortcut})`}
						onClick={toggleCommandPalette}
						className="hidden h-9 w-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-border-subtle bg-bg-surface text-xs text-text-muted hover:border-border-active hover:text-text-secondary md:inline-flex xl:w-auto xl:gap-2 xl:px-2.5"
					>
						<Command size={15} strokeWidth={1.75} />
						<span className="hidden xl:inline">{t.topbar.search}</span>
					</button>
				</div>
				<div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
					<div
						role="status"
						aria-label={
							brokerOnline ? t.topbar.brokerOnline : t.topbar.brokerOffline
						}
						title={
							brokerOnline ? t.topbar.brokerOnline : t.topbar.brokerOffline
						}
						className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md lg:rounded-md lg:border lg:border-border-subtle lg:bg-bg-surface lg:px-2 lg:py-1.5"
					>
						<span
							aria-hidden="true"
							className={`h-2 w-2 shrink-0 rounded-full ${
								brokerOnline ? "bg-signal-emerald/85" : "bg-signal-crimson/80"
							}`}
						/>
						<span className="hidden whitespace-nowrap font-mono text-[10px] text-text-secondary lg:inline">
							{brokerOnline
								? t.topbar.brokerCompactOnline
								: t.topbar.brokerCompactOffline}
						</span>
					</div>
					<div className="hidden shrink-0 items-center gap-1.5 md:flex">
						<LanguageSwitcher className="h-8 shrink-0 whitespace-nowrap" />
						<ThemeSwitcher className="h-8 w-8 shrink-0 whitespace-nowrap" />
					</div>
					<Button
						size="sm"
						variant="danger"
						aria-label={t.topbar.emergencyMasterOff}
						title={t.topbar.emergencyMasterOff}
						onClick={() => void emergencyMasterOff()}
						className="h-9 w-9 shrink-0 gap-1.5 whitespace-nowrap p-0 text-[11px] sm:w-auto sm:px-2 lg:px-2"
					>
						<Power size={15} className="shrink-0" strokeWidth={1.75} />
						<span className="hidden sm:inline">{t.topbar.emergencyShort}</span>
					</Button>
					<div ref={accountMenuRef} className="relative shrink-0">
						<button
							type="button"
							aria-label={`${t.topbar.adminAccount}: ${adminUser?.name ?? ""}`}
							aria-haspopup="menu"
							aria-expanded={accountMenuOpen}
							onClick={() => setAccountMenuOpen((isOpen) => !isOpen)}
							title={`${adminUser?.name ?? t.topbar.adminAccount}${roleLabel ? ` · ${roleLabel}` : ""}`}
							className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-border-subtle bg-bg-surface px-0 text-text-secondary transition-colors hover:border-border-active hover:bg-bg-elevated hover:text-text-primary lg:w-auto lg:max-w-32.5 lg:justify-start lg:px-2 xl:max-w-40"
						>
							<span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-bg-elevated font-telemetry text-[9px] font-medium text-text-secondary">
								{initials}
							</span>
							<span className="hidden min-w-0 truncate text-xs font-medium lg:inline">
								{adminUser?.name}
							</span>
							<ChevronDown
								size={12}
								className="hidden shrink-0 lg:block"
								strokeWidth={1.75}
								aria-hidden="true"
							/>
						</button>
						{accountMenuOpen && (
							<div
								role="menu"
								aria-label={t.topbar.adminAccount}
								className="absolute right-0 top-full z-40 mt-2 w-72 max-w-[calc(100vw-24px)] rounded-xl border border-border-subtle bg-bg-surface p-2 shadow-sm"
							>
								<div className="space-y-3 border-b border-border-subtle px-2 py-3 md:hidden">
									<div className="space-y-1.5">
										<label className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
											{t.topbar.selectedFloor}
										</label>
										{renderFloorSelect(
											"h-9 w-full shrink-0 whitespace-nowrap bg-bg-primary px-2.5 text-xs",
										)}
									</div>
									<button
										type="button"
										onClick={() => {
											setAccountMenuOpen(false);
											toggleCommandPalette();
										}}
										className="flex h-9 w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-border-subtle bg-bg-primary px-2.5 text-xs text-text-secondary hover:border-border-active hover:text-text-primary"
									>
										<Command size={15} strokeWidth={1.75} />
										<span>{t.topbar.search}</span>
										<kbd className="ml-auto font-telemetry text-[10px]">
											{t.topbar.commandShortcut}
										</kbd>
									</button>
									<div className="flex items-center justify-between gap-3">
										<LanguageSwitcher className="h-8 shrink-0 whitespace-nowrap" />
										<ThemeSwitcher className="h-8 w-8 shrink-0 whitespace-nowrap" />
									</div>
								</div>
								<div className="border-b border-border-subtle px-3 py-3">
									<div className="flex min-w-0 items-start justify-between gap-2">
										<p
											title={adminUser?.name}
											className="min-w-0 truncate text-sm font-medium text-text-primary"
										>
											{adminUser?.name}
										</p>
										{roleLabel && (
											<span className="shrink-0 whitespace-nowrap rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-text-muted">
												{roleLabel}
											</span>
										)}
									</div>
									<p className="mt-1 truncate font-mono text-xs text-text-muted">
										{adminUser?.username ?? adminUser?.email}
									</p>
									{buildingSummary && (
										<p className="mt-2 line-clamp-2 break-words text-[11px] leading-4 text-text-secondary [overflow-wrap:anywhere]">
											{buildingSummary}
										</p>
									)}
								</div>
								<button
									type="button"
									role="menuitem"
									onClick={() => {
										setAccountMenuOpen(false);
										setProfileOpen(true);
									}}
									className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-active"
								>
									<UserRound size={14} className="shrink-0" strokeWidth={1.75} />
									{t.topbar.accountProfile}
								</button>
								<button
									type="button"
									role="menuitem"
									onClick={handleSignOut}
									className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs text-signal-crimson transition-colors hover:bg-signal-crimson/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-active"
								>
									<LogOut size={14} className="shrink-0" strokeWidth={1.75} />
									{t.topbar.signOut}
								</button>
							</div>
						)}
					</div>
				</div>
			</header>
			<AccountProfileModal
				open={profileOpen}
				onClose={() => setProfileOpen(false)}
			/>
		</>
	);
}
