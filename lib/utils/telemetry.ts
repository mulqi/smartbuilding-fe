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
	let watts = 0;
	let estimated = false;
	for (const light of active) {
		const reading = light.currentWatt;
		if (reading !== undefined && Number.isFinite(reading) && reading >= 0) {
			watts += reading;
		} else {
			watts += light.ratedWattage ?? light.wattage;
			estimated = true;
		}
	}
	return { on: active.length, count: lights.length, watts, estimated };
}

export function powerSeries(entries: TelemetrySummaryEntry[]) {
	const points = entries
		.map(({ recordedHour, avgWatt }) => ({ time: Date.parse(recordedHour), watts: avgWatt }))
		.filter(({ time, watts }) => Number.isFinite(time) && Number.isFinite(watts) && watts >= 0)
		.sort((a, b) => a.time - b.time);
	const peak = Math.max(0, ...points.map((point) => point.watts)) || 1;
	const start = points[0]?.time ?? 0;
	const span = (points.at(-1)?.time ?? start) - start;
	const ticks = [0, 25, 50, 75, 100].map((y) => ({ y, watts: peak * (1 - y / 100) }));
	return {
		ticks,
		points: points.map(({ time, watts }) => ({
			time,
			watts,
			x: span ? ((time - start) / span) * 100 : 50,
			y: 100 - (watts / peak) * 100,
		})),
	};
}
