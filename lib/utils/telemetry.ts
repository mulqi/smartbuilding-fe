import type { SwitchableDevice, TelemetrySummaryEntry } from "@/types";
import type { Locale } from "../i18n";

export function formatReading(value: number, locale: Locale, digits = 1) {
	return value.toLocaleString(locale, { maximumFractionDigits: digits });
}

export function formatClock(time: number, locale: Locale, timeZone?: string) {
	const options = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } as const;
	try {
		return new Date(time).toLocaleTimeString(locale, { ...options, timeZone });
	} catch {
		return new Date(time).toLocaleTimeString(locale, options);
	}
}

export function summarizeLights(lights: SwitchableDevice[]) {
	const active = lights.filter((light) => light.actualState);
	return {
		on: active.length,
		count: lights.length,
		watts: active.reduce((sum, light) => sum + (light.ratedWattage ?? light.wattage), 0),
	};
}

export function powerSeries(entries: TelemetrySummaryEntry[]) {
	const points = entries
		.map(({ recordedHour, avgWatt }) => ({ time: Date.parse(recordedHour), watts: avgWatt }))
		.filter(({ time, watts }) => Number.isFinite(time) && Number.isFinite(watts) && watts >= 0)
		.sort((a, b) => a.time - b.time);
	const peak = Math.max(1, ...points.map((point) => point.watts));
	const start = points[0]?.time ?? 0;
	const span = (points.at(-1)?.time ?? start) - start;
	return {
		peak,
		points: points.map(({ time, watts }) => ({
			time,
			watts,
			x: span ? ((time - start) / span) * 100 : 50,
			y: 100 - (watts / peak) * 100,
		})),
	};
}
