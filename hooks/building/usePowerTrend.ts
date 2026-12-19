"use client";

import { useEffect, useMemo, useState } from "react";
import { hourlyPoints, historyPoints, shortTrendPoints } from "@/lib";
import { useBuildingStore } from "@/store";
import { getTelemetryHistory, getTelemetrySummary } from "@/services/api/telemetry";
import { USE_MOCK } from "@/services/http";
import type { PowerTrendPoint, TrendRange } from "@/types";

export function usePowerTrend() {
	const [range, setRange] = useState<TrendRange>("24h");
	const [now, setNow] = useState(Date.now);
	const buildingId = useBuildingStore((s) => s.buildingId);
	const refresh = useBuildingStore((s) => s.refreshTelemetrySummary);
	const entries = useBuildingStore((s) => s.telemetrySummary);
	const failed = useBuildingStore((s) => s.telemetrySummaryFailed);
	const live = useBuildingStore((s) => s.liveTrend);
	const [history, setHistory] = useState<{
		id: string;
		range: TrendRange;
		points: PowerTrendPoint[];
		failed: boolean;
	}>();
	const short = range === "15m" || range === "1h";
	const fetchHistory = range !== "24h" && !USE_MOCK;
	useEffect(() => {
		if (!buildingId) return;
		let active = true;
		let pending = false;
		async function loadHistory(id: string) {
			if (!fetchHistory || pending) return;
			pending = true;
			try {
				const points = short
					? historyPoints(await getTelemetryHistory(id, range))
					: hourlyPoints(await getTelemetrySummary(id, 168));
				if (active) {
					setHistory({ id, range, points, failed: false });
					setNow(Date.now());
				}
			} catch {
				if (active) setHistory((previous) => ({
					id, range, failed: true,
					points: previous?.id === id && previous.range === range ? previous.points : [],
				}));
			} finally {
				pending = false;
			}
		}
		void loadHistory(buildingId);
		const update = () => {
			if (document.visibilityState !== "visible") return;
			setNow(Date.now());
			void refresh();
			void loadHistory(buildingId);
		};
		const timer = window.setInterval(update, 30000);
		document.addEventListener("visibilitychange", update);
		return () => {
			active = false;
			window.clearInterval(timer);
			document.removeEventListener("visibilitychange", update);
		};
	}, [buildingId, refresh, range, short, fetchHistory]);
	const current = history?.id === buildingId && history.range === range ? history : undefined;
	const samples = useMemo(() => {
		if (short) return shortTrendPoints(current?.points ?? [], live);
		return fetchHistory ? current?.points ?? [] : hourlyPoints(entries);
	}, [short, current, live, fetchHistory, entries]);
	return {
		range,
		setRange,
		samples,
		end: Math.max(now, live.at(-1)?.timestamp ?? 0),
		failed: fetchHistory ? !!current?.failed : !short && failed,
		loading: fetchHistory && !current,
	};
}
