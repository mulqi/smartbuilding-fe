"use client";

import { useEffect, useMemo, useState } from "react";
import { hourlyPoints } from "@/lib";
import { useBuildingStore } from "@/store";
import { getTelemetrySummary } from "@/services/api/telemetry";
import { USE_MOCK } from "@/services/http";
import type { TelemetrySummaryEntry, TrendRange } from "@/types";

export function usePowerTrend() {
	const [range, setRange] = useState<TrendRange>("24h");
	const [now, setNow] = useState(Date.now);
	const buildingId = useBuildingStore((s) => s.buildingId);
	const refresh = useBuildingStore((s) => s.refreshTelemetrySummary);
	const entries = useBuildingStore((s) => s.telemetrySummary);
	const failed = useBuildingStore((s) => s.telemetrySummaryFailed);
	const live = useBuildingStore((s) => s.liveTrend);
	const [week, setWeek] = useState<{
		id: string;
		entries: TelemetrySummaryEntry[];
		failed: boolean;
	}>();
	const weekly = range === "7h" && !USE_MOCK;
	useEffect(() => {
		if (!buildingId) return;
		let active = true;
		let pending = false;
		async function loadWeek(id: string) {
			if (pending) return;
			pending = true;
			try {
				const data = await getTelemetrySummary(id, 168);
				if (active) setWeek({ id, entries: data, failed: false });
			} catch {
				if (active)
					setWeek((previous) => ({
						id,
						entries: previous?.id === id ? previous.entries : [],
						failed: true,
					}));
			} finally {
				pending = false;
			}
		}
		if (weekly) void loadWeek(buildingId);
		const update = () => {
			if (document.visibilityState !== "visible") return;
			setNow(Date.now());
			void refresh();
			if (weekly) void loadWeek(buildingId);
		};
		const timer = window.setInterval(update, 30000);
		document.addEventListener("visibilitychange", update);
		return () => {
			active = false;
			window.clearInterval(timer);
			document.removeEventListener("visibilitychange", update);
		};
	}, [buildingId, refresh, weekly]);
	const history = weekly ? (week?.id === buildingId ? week?.entries : undefined) : entries;
	const hourly = useMemo(() => hourlyPoints(history ?? []), [history]);
	const short = range === "15m" || range === "1h";
	return {
		range,
		setRange,
		samples: short ? live : hourly,
		end: Math.max(now, live.at(-1)?.timestamp ?? 0),
		failed: !short && (weekly ? week?.id === buildingId && !!week?.failed : failed),
		loading: weekly && !history,
	};
}
