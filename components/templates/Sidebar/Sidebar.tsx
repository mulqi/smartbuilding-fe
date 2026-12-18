"use client";
import { useBuildingPermissions } from "@/hooks";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
	Camera,
	ChevronLeft,
	ChevronRight,
	Clock,
	Building2,
	Fan,
	Grid2X2,
	Lightbulb,
	LockKeyhole,
	Cpu,
	Users,
	X,
	type LucideIcon,
} from "lucide-react";
import { buildingOption, TRANSLATIONS } from "@/lib";
import { Select, StatusBadge } from "@/components/core";
import { useAuthStore, useUiStore, useBuildingStore } from "@/store";
import type { SystemCategory } from "@/types";
import type { TranslationDictionary } from "@/lib";
import type { SidebarProps } from "./Sidebar.interface";

const activeItems: {
	id: "overview" | "lighting" | "nodes" | "schedules" | "buildings" | "users";
	label: keyof TranslationDictionary["sidebar"];
	href: string;
	icon: LucideIcon;
}[] = [
	{ id: "overview", label: "overview", href: "/overview", icon: Grid2X2 },
	{
		id: "lighting",
		label: "lightingPower",
		href: "/lighting",
		icon: Lightbulb,
	},
	{ id: "nodes", label: "deviceNodes", href: "/nodes", icon: Cpu },
	{ id: "schedules", label: "schedules", href: "/schedules", icon: Clock },
	{ id: "buildings", label: "buildings", href: "/buildings", icon: Building2 },
	{ id: "users", label: "users", href: "/users", icon: Users },
];

const futureItems: {
	id: Exclude<SystemCategory, "lighting">;
	icon: LucideIcon;
}[] = [
	{ id: "hvac", icon: Fan },
	{ id: "cctv", icon: Camera },
	{ id: "access", icon: LockKeyhole },
];

export function Sidebar({ className }: SidebarProps) {
	const [collapsed, setCollapsed] = useState(false);
	const pathname = usePathname();
	const openComingSoonModal = useUiStore((state) => state.openComingSoonModal);
	const isMobileSidebarOpen = useUiStore((state) => state.isMobileSidebarOpen);
	const closeMobileSidebar = useUiStore((state) => state.closeMobileSidebar);
	const locale = useUiStore((state) => state.locale);
	const adminUser = useAuthStore((state) => state.adminUser);
	const t = TRANSLATIONS[locale];
	const building = useBuildingStore((state) => state.building);
	const buildings = useBuildingStore((state) => state.buildings);
	const setActiveBuilding = useBuildingStore((state) => state.setActiveBuilding);
	const online = useBuildingStore((state) => state.connectionStatus === "connected");
	const { allBuildings, manageBuilding, manageUsers } = useBuildingPermissions();
	const visibleItems = activeItems.filter(({ id }) => {
		if (id === "buildings") return manageBuilding;
		if (id === "users") return manageUsers;
		return true;
	});
	const width = collapsed ? "w-16" : "w-16 md:w-60";

	useEffect(() => {
		const desktopViewport = window.matchMedia("(min-width: 768px)");
		const closeOnDesktop = () => {
			if (desktopViewport.matches) closeMobileSidebar();
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape" && isMobileSidebarOpen) closeMobileSidebar();
		};

		desktopViewport.addEventListener("change", closeOnDesktop);
		window.addEventListener("keydown", closeOnEscape);
		closeOnDesktop();

		return () => {
			desktopViewport.removeEventListener("change", closeOnDesktop);
			window.removeEventListener("keydown", closeOnEscape);
		};
	}, [closeMobileSidebar, isMobileSidebarOpen]);

	const openModule = (category: SystemCategory, mobile = false) => {
		const subsystem = t.systems[category];
		openComingSoonModal({
			title: subsystem,
			category,
			note: t.comingSoon.notes[category],
		});
		if (mobile) closeMobileSidebar();
	};

	const renderNavigation = (mobile = false) => {
		const isCollapsed = !mobile && collapsed;
		const closeAfterNavigation = () => {
			if (mobile) closeMobileSidebar();
		};

		return (
			<>
				<div
					className={`flex h-14 shrink-0 items-center border-b border-border-subtle ${isCollapsed ? "justify-center" : "justify-between px-4"}`}
				>
					<Link
						href="/overview"
						aria-label={t.sidebar.brandHome}
						onClick={closeAfterNavigation}
						className="flex items-center gap-2.5 overflow-hidden"
					>
						<Image
							src="/icon.svg"
							alt=""
							width={28}
							height={28}
							priority
							unoptimized
							className="h-7 w-7 shrink-0 rounded-lg"
						/>
						{!isCollapsed && (
							<span className="whitespace-nowrap text-xs font-semibold tracking-[0.08em]">
								<span className="block text-lg tracking-tight">GardaVolt</span>
								<span className="block text-[9px] text-text-muted">BUILDING MANAGEMENT</span>
							</span>
						)}
					</Link>
					{mobile ? (
						<button
							type="button"
							aria-label={t.sidebar.closeMobileNavigation}
							onClick={closeMobileSidebar}
							className="rounded p-1 text-text-muted hover:bg-bg-elevated hover:text-text-primary"
						>
							<X size={16} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
						</button>
					) : !isCollapsed ? (
						<button
							type="button"
							aria-label={t.sidebar.collapseNavigation}
							onClick={() => setCollapsed(true)}
							className="hidden rounded p-1 text-text-muted hover:bg-bg-elevated hover:text-text-primary md:block"
						>
							<ChevronLeft size={16} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
						</button>
					) : null}
				</div>
				{isCollapsed && (
					<button
						type="button"
						aria-label={t.sidebar.expandNavigation}
						onClick={() => setCollapsed(false)}
						className="mx-auto mt-3 rounded p-1 text-text-muted hover:bg-bg-elevated hover:text-text-primary"
					>
						<ChevronRight size={16} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
					</button>
				)}
				<nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
					{!isCollapsed && (
						<div className="space-y-3">
							{building && (
								<div className="rounded-lg border border-border-subtle bg-bg-primary p-2">
									{allBuildings && buildings.length > 1 ? (
										<Select
											aria-label={t.topbar.building}
											options={buildings.map(buildingOption)}
											value={building.id}
											onChange={(id) => void setActiveBuilding(id)}
										/>
									) : (
										<div className="flex items-center gap-2 text-sm font-semibold">
											<Building2
												size={16}
												strokeWidth={1.75}
												className="text-overview-accent"
											/>
											{building.code}
										</div>
									)}
									<p className="mt-1 truncate text-xs text-text-secondary">{building.name}</p>
								</div>
							)}
							{adminUser && (
								<p className="truncate rounded-lg bg-bg-primary px-2 py-1.5 text-xs text-overview-accent">
									{adminUser.name}
								</p>
							)}
						</div>
					)}
					<section>
						{!isCollapsed && (
							<p
								className={`mb-2 px-2 text-[10px] font-semibold tracking-widest text-text-muted ${mobile ? "" : "hidden md:block"}`}
							>
								{t.sidebar.operations}
							</p>
						)}
						<div className="space-y-1">
							{visibleItems.map(({ id, label, href, icon: Icon }) => {
								const active = pathname === href;
								const title = t.sidebar[label];
								return (
									<Link
										key={id}
										href={href}
										title={isCollapsed ? title : undefined}
										aria-current={active ? "page" : undefined}
										onClick={closeAfterNavigation}
										className={`flex h-9 items-center gap-2 rounded-md px-2 text-xs transition-colors ${active ? "bg-overview-accent/10 font-semibold text-overview-accent" : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"} ${isCollapsed ? "justify-center" : mobile ? "" : "justify-center md:justify-start"}`}
									>
										<Icon size={16} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
										{!isCollapsed && (
											<span
												className={
													mobile
														? "min-w-0 flex-1 truncate"
														: "hidden min-w-0 flex-1 truncate md:inline"
												}
											>
												{title}
											</span>
										)}
									</Link>
								);
							})}
						</div>
					</section>
					<section>
						{!isCollapsed && (
							<p
								className={`mb-2 px-2 text-[10px] font-semibold tracking-widest text-text-muted ${mobile ? "" : "hidden md:block"}`}
							>
								{t.sidebar.buildingSystems}
							</p>
						)}
						<div className="space-y-1">
							{futureItems.map(({ id, icon: Icon }) => (
								<button
									type="button"
									key={id}
									title={isCollapsed ? t.systems[id] : undefined}
									onClick={() => openModule(id, mobile)}
									className={`flex h-9 w-full items-center gap-2 rounded-md px-2 text-xs text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary ${isCollapsed ? "justify-center" : mobile ? "" : "justify-center md:justify-start"}`}
								>
									<Icon size={16} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
									{!isCollapsed && (
										<span
											className={`min-w-0 flex-1 items-center gap-1 ${mobile ? "flex" : "hidden md:flex"}`}
										>
											<span className="min-w-0 flex-1 text-left">{t.systems[id]}</span>
											<span className="overview-phase" data-soon={id === "hvac"}>
												{id === "hvac" ? t.sidebar.soon : t.overview.systemPhaseTwo}
											</span>
										</span>
									)}
								</button>
							))}
						</div>
					</section>
					{!isCollapsed && (
						<div className="border-t border-border-subtle pt-4">
							<StatusBadge
								status={online ? "online" : "offline"}
								label={online ? t.topbar.brokerCompactOnline : t.topbar.brokerCompactOffline}
							/>
						</div>
					)}
				</nav>
			</>
		);
	};

	return (
		<>
			<aside
				className={`flex h-screen shrink-0 flex-col border-r border-border-subtle bg-bg-surface transition-[width] duration-150 ${width} ${className ?? ""}`}
			>
				{renderNavigation()}
			</aside>
			<AnimatePresence>
				{isMobileSidebarOpen && (
					<motion.div
						className="fixed inset-0 z-70 md:hidden"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.15, ease: "easeOut" }}
					>
						<motion.button
							type="button"
							aria-label={t.sidebar.closeMobileNavigation}
							onClick={closeMobileSidebar}
							className="absolute inset-0 bg-black/60"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
						/>
						<motion.aside
							role="dialog"
							aria-modal="true"
							aria-label={t.sidebar.mobileNavigation}
							initial={{ x: -260 }}
							animate={{ x: 0 }}
							exit={{ x: -260 }}
							transition={{ duration: 0.18, ease: "easeOut" }}
							className="absolute inset-y-0 left-0 z-10 flex h-full w-65 flex-col border-r border-border-subtle bg-bg-surface"
						>
							{renderNavigation(true)}
						</motion.aside>
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
}
