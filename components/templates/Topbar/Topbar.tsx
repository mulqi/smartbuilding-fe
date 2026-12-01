"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
	ChevronDown,
	Command,
	LogOut,
	Menu,
	Siren,
	UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { FLOORS, getFloorLabel, TRANSLATIONS, type FloorFilter } from "@/lib";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import {
	AccountProfileModal,
	Button,
	LanguageSwitcher,
	ThemeSwitcher,
} from "@/components/core";
import type { TopbarProps } from "./Topbar.interface";

export function Topbar({ className }: TopbarProps) {
	const router = useRouter();
	const accountMenuRef = useRef<HTMLDivElement>(null);
	const [accountMenuOpen, setAccountMenuOpen] = useState(false);
	const [profileOpen, setProfileOpen] = useState(false);
	const brokerStatus = useBuildingStore((state) => state.connectionStatus);
	const brokerOnline = brokerStatus === "connected";
	const selectedFloor = useBuildingStore((state) => state.selectedFloor);
	const buildings = useBuildingStore((state) => state.buildings);
	const activeBuildingId = useBuildingStore((state) => state.buildingId);
	const setActiveBuilding = useBuildingStore((state) => state.setActiveBuilding);
	const setSelectedFloor = useBuildingStore((state) => state.setSelectedFloor);
	const emergencyMasterOff = useBuildingStore(
		(state) => state.emergencyMasterOff,
	);
	const toggleCommandPalette = useUiStore(
		(state) => state.toggleCommandPalette,
	);
	const toggleMobileSidebar = useUiStore((state) => state.toggleMobileSidebar);
	const adminUser = useAuthStore((state) => state.adminUser);
	const logout = useAuthStore((state) => state.logout);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const accountBuilding = adminUser?.building;
	const buildingSummary = adminUser?.role === "SUPER_ADMIN"
		? t.topbar.allBuildings
		: [accountBuilding?.code, accountBuilding?.name, accountBuilding?.address]
				.filter(Boolean)
				.join(" · ") || adminUser?.buildingId || "";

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
			router.replace("/login");
		}
	};

	return (
		<>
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
				{buildings.length > 0 && (
					<>
						<label className="sr-only" htmlFor="building-select">
							{t.topbar.building}
						</label>
						<select
							id="building-select"
							value={activeBuildingId ?? ""}
							onChange={(event) => void setActiveBuilding(event.target.value)}
							disabled={adminUser?.role !== "SUPER_ADMIN"}
							className="h-9 max-w-36 shrink-0 rounded-md border border-border-subtle bg-bg-surface px-2.5 text-xs text-text-primary outline-none focus:border-border-active disabled:cursor-not-allowed disabled:opacity-70 sm:max-w-52"
						>
							{buildings.map((building) => (
								<option key={building.id} value={building.id}>
									{building.code} · {building.name}
								</option>
							))}
						</select>
					</>
				)}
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
					<span className="font-mono text-xs tracking-wide text-text-secondary">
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
				<div ref={accountMenuRef} className="relative">
					<button
						type="button"
						aria-label={`${t.topbar.adminAccount}: ${adminUser?.name ?? ""}`}
						aria-haspopup="menu"
						aria-expanded={accountMenuOpen}
						onClick={() => setAccountMenuOpen((isOpen) => !isOpen)}
						className="inline-flex h-9 max-w-40 shrink-0 items-center gap-2 rounded-md border border-border-subtle bg-bg-surface px-2.5 text-text-secondary transition-colors hover:border-border-active hover:bg-bg-elevated hover:text-text-primary xl:max-w-52"
					>
						<UserRound size={15} className="shrink-0" strokeWidth={1.75} />
						<span className="hidden truncate text-xs font-medium lg:inline">
							{adminUser?.name}
						</span>
						<ChevronDown
							size={13}
							className="hidden shrink-0 lg:block"
							strokeWidth={1.75}
							aria-hidden="true"
						/>
					</button>
					{accountMenuOpen && (
						<div
							role="menu"
							aria-label={t.topbar.adminAccount}
							className="absolute right-0 top-full z-40 mt-2 w-64 rounded-md border border-border-subtle bg-bg-surface p-2"
						>
							<div className="border-b border-border-subtle px-3 py-2">
								<p className="truncate text-sm font-medium text-text-primary">
									{adminUser?.name}
								</p>
								<p className="mt-1 truncate font-mono text-[11px] text-text-muted">
									{adminUser?.email}
								</p>
								{buildingSummary && (
									<p className="mt-2 text-[11px] leading-4 text-text-secondary">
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
								className="mt-1 flex w-full items-center rounded px-3 py-2 text-left text-xs text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
							>
								{t.topbar.accountProfile}
							</button>
							<button
								type="button"
								role="menuitem"
								onClick={handleSignOut}
								className="mt-1 flex w-full items-center gap-2 rounded px-3 py-2 text-left text-xs text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
							>
								<LogOut size={14} strokeWidth={1.75} />
								{t.topbar.signOut}
							</button>
						</div>
					)}
				</div>
			</div>
		</header>
		<AccountProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
		</>
	);
}
