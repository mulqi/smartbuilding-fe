"use client";

import "./dashboard.css";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { CommandPalette, ComingSoonModal, Sidebar, Topbar } from "@/components";
import { cn, isDashboardPath, TRANSLATIONS } from "@/lib";
import { realtimeService } from "@/services/realtime";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";

export default function DashboardLayout({
	children,
}: Readonly<{ children: ReactNode }>) {
	const router = useRouter();
	const pathname = usePathname();
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const refreshProfile = useAuthStore((state) => state.refreshProfile);
	const restoreActiveBuildingId = useBuildingStore(
		(state) => state.restoreActiveBuildingId,
	);
	const fetchDevices = useBuildingStore((state) => state.fetchDevices);
	const dashboardReady = useBuildingStore((state) => state.dashboardReady);
	const activeBuildingId = useBuildingStore((state) => state.buildingId);
	const commandPending = useBuildingStore((state) =>
		state.devices.some((device) => device.commandStatus === "pending"),
	);
	const refreshActiveBuildingStatus = useBuildingStore(
		(state) => state.refreshActiveBuildingStatus,
	);
	const applyRealtimeEvent = useBuildingStore(
		(state) => state.applyRealtimeEvent,
	);
	const setConnectionStatus = useBuildingStore(
		(state) => state.setConnectionStatus,
	);
	const setDashboardReady = useBuildingStore(
		(state) => state.setDashboardReady,
	);

	useEffect(() => {
		const handleUnauthorized = () => {
			if (isDashboardPath(window.location.pathname)) {
				router.replace("/login");
			}
		};
		window.addEventListener("gardavolt:unauthorized", handleUnauthorized);
		return () => {
			window.removeEventListener("gardavolt:unauthorized", handleUnauthorized);
		};
	}, [router]);

	useEffect(() => {
		if (!hasHydrated || !isDashboardPath(pathname)) return;
		if (!isAuthenticated) {
			setDashboardReady(false);
			router.replace("/login");
			return;
		}
		setDashboardReady(false);
		restoreActiveBuildingId();
		let active = true;
		void (async () => {
			try {
				await refreshProfile();
				if (active) await fetchDevices();
			} catch (error) {
				toast.error(
					error instanceof Error
						? error.message
						: TRANSLATIONS[useUiStore.getState().locale].notifications
								.loadFailed,
				);
			} finally {
				if (active) {
					setDashboardReady(useAuthStore.getState().isAuthenticated);
				}
			}
		})();
		return () => {
			active = false;
		};
	}, [
		fetchDevices,
		hasHydrated,
		isAuthenticated,
		pathname,
		refreshProfile,
		restoreActiveBuildingId,
		router,
		setDashboardReady,
	]);

	useEffect(() => {
		if (!hasHydrated || !isAuthenticated || !isDashboardPath(pathname)) return;
		return realtimeService.connect(applyRealtimeEvent, setConnectionStatus);
	}, [activeBuildingId, applyRealtimeEvent, hasHydrated, isAuthenticated, pathname, setConnectionStatus]);

	useEffect(() => {
		if (!dashboardReady || !activeBuildingId || !isDashboardPath(pathname))
			return;

		let refreshInFlight = false;
		const refreshStatus = () => {
			if (document.visibilityState === "hidden" || refreshInFlight) return;
			refreshInFlight = true;
			void refreshActiveBuildingStatus()
				.catch((error: unknown) => {
					console.error("Background building status refresh failed.", error);
				})
				.finally(() => {
					refreshInFlight = false;
				});
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === "visible") refreshStatus();
		};

		// Two requests per refresh share the 300 requests / 15 min API budget.
		// Allow the server's 5s ACK window and 250ms expiry sweep before polling.
		const intervalId = window.setInterval(refreshStatus, commandPending ? 5250 : 15000);
		document.addEventListener("visibilitychange", onVisibilityChange);
		return () => {
			window.clearInterval(intervalId);
			document.removeEventListener("visibilitychange", onVisibilityChange);
		};
	}, [activeBuildingId, commandPending, dashboardReady, pathname, refreshActiveBuildingStatus]);

	return (
		<div
			className={cn(
				"dashboard-shell flex h-screen overflow-hidden bg-bg-primary",
				["/overview", "/lighting", "/users", "/buildings", "/schedules", "/nodes"].includes(pathname) && "overview-shell",
			)}
		>
			<Sidebar className="hidden md:flex" />
			<div className="flex min-w-0 flex-1 flex-col">
				<Topbar />
				<main className="flex-1 overflow-y-auto">
					<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 p-4 md:p-7">
						{children}
					</div>
				</main>
			</div>
			<ComingSoonModal />
			<CommandPalette />
		</div>
	);
}
