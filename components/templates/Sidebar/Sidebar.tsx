"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
	Activity,
	Camera,
	ChevronLeft,
	ChevronRight,
	Command,
	Fan,
	Grid2X2,
	Lightbulb,
	LockKeyhole,
	Cpu,
	X,
	type LucideIcon,
} from "lucide-react";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { SystemCategory } from "@/types";
import type { TranslationDictionary } from "@/lib";
import type { SidebarProps } from "./Sidebar.interface";

const activeItems: {
	id: "overview" | "lighting" | "nodes";
	label: keyof TranslationDictionary["sidebar"];
	href: string;
	icon: LucideIcon;
}[] = [
	{ id: "overview", label: "overview", href: "/", icon: Grid2X2 },
	{ id: "lighting", label: "lightingPower", href: "/lighting", icon: Lightbulb },
	{ id: "nodes", label: "deviceNodes", href: "/nodes", icon: Cpu },
];

const futureItems: { id: Exclude<SystemCategory, "lighting">; icon: LucideIcon }[] = [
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
	const toggleCommandPalette = useUiStore(
		(state) => state.toggleCommandPalette,
	);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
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
						href="/"
						aria-label={t.sidebar.brandHome}
						onClick={closeAfterNavigation}
						className="flex items-center gap-2.5 overflow-hidden"
					>
						<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border-active bg-bg-elevated text-accent-primary">
							<Activity size={16} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
						</span>
						{!isCollapsed && (
							<span className="whitespace-nowrap text-xs font-semibold tracking-[0.08em]">
								GardaVolt <span className="text-text-muted">BMS</span>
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
				<nav className="flex-1 space-y-6 overflow-y-auto px-2 py-5">
					<section>
						{!isCollapsed && (
							<p
								className={`mb-2 px-2 text-[10px] font-semibold tracking-widest text-text-muted ${mobile ? "" : "hidden md:block"}`}
							>
								{t.sidebar.operations}
							</p>
						)}
						<div className="space-y-1">
							{activeItems.map(({ id, label, href, icon: Icon }) => {
								const active = pathname === href;
								const title = t.sidebar[label];
								return (
									<Link
										key={id}
										href={href}
										title={isCollapsed ? title : undefined}
										aria-current={active ? "page" : undefined}
										onClick={closeAfterNavigation}
										className={`flex h-9 items-center gap-3 rounded-md px-2.5 text-sm transition-colors ${active ? "bg-bg-elevated text-text-primary" : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"} ${isCollapsed ? "justify-center" : mobile ? "" : "justify-center md:justify-start"}`}
									>
										<Icon
											size={16}
											className="h-4 w-4 shrink-0"
											strokeWidth={1.75}
										/>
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
									className={`flex h-9 w-full items-center gap-3 rounded-md px-2.5 text-sm text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary ${isCollapsed ? "justify-center" : mobile ? "" : "justify-center md:justify-start"}`}
								>
									<Icon
										size={16}
										className="h-4 w-4 shrink-0"
										strokeWidth={1.75}
									/>
									{!isCollapsed && (
										<span
											className={`min-w-0 flex-1 items-center gap-2.5 ${mobile ? "flex" : "hidden md:flex"}`}
										>
											<span className="min-w-0 flex-1 truncate text-left">
												{t.systems[id]}
											</span>
											<span className="shrink-0 rounded bg-signal-amber/10 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-signal-amber">
												{t.sidebar.soon}
											</span>
										</span>
									)}
								</button>
							))}
						</div>
					</section>
				</nav>
				<div className="shrink-0 border-t border-border-subtle p-2">
					<button
						type="button"
						onClick={() => {
							if (mobile) closeMobileSidebar();
							toggleCommandPalette();
						}}
						title={isCollapsed ? t.sidebar.commandPalette : undefined}
						className={`flex h-9 w-full items-center gap-3 rounded-md px-2.5 text-xs text-text-muted hover:bg-bg-elevated hover:text-text-secondary ${isCollapsed ? "justify-center" : mobile ? "" : "justify-center md:justify-start"}`}
					>
						<Command size={16} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
						{!isCollapsed && (
							<span
								className={`flex-1 items-center justify-between ${mobile ? "flex" : "hidden md:flex"}`}
							>
								<span className="text-left">{t.sidebar.commandPalette}</span>
								<kbd className="rounded border border-border-subtle px-1 py-0.5 font-telemetry text-[9px]">
									⌘K
								</kbd>
							</span>
						)}
					</button>
				</div>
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
