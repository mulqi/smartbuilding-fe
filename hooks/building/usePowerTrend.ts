"use client";

import { useEffect, useMemo } from "react";
import { powerSeries } from "@/lib";
import { useBuildingStore } from "@/store";

export function usePowerTrend() {
	const entries = useBuildingStore((state) => state.telemetrySummary);
	const failed = useBuildingStore((state) => state.telemetrySummaryFailed);
	const buildingId = useBuildingStore((state) => state.buildingId);
	const refresh = useBuildingStore((state) => state.refreshTelemetrySummary);

	// Socket events contain instantaneous watts, not the hourly averages.
	useEffect(() => {
		if (!buildingId) return;
		const update = () => {
			if (document.visibilityState === "visible") void refresh();
		};
		const timer = window.setInterval(update, 30_000);
		document.addEventListener("visibilitychange", update);
		return () => {
			window.clearInterval(timer);
			document.removeEventListener("visibilitychange", update);
		};
	}, [buildingId, refresh]);

	const series = useMemo(() => powerSeries(entries), [entries]);
	return { ...series, failed };
}
