import type {
	SwitchableDevice,
	TelemetryPoint,
	TelemetrySummaryEntry,
	TrendRange,
} from "@/types";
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

export const scaleTicks = [0, 25, 50, 75, 100] as const;

const hour = 3_600_000;
export const trendWindows: Record<TrendRange, number> = {
	"15m": hour / 4,
	"1h": hour,
	"24h": 24 * hour,
	"7h": 168 * hour,
};

export function hourlyPoints(entries: TelemetrySummaryEntry[]): TelemetryPoint[] {
	return entries.map((entry) => ({
		timestamp: Date.parse(entry.recordedHour),
		powerW: entry.avgWatt,
		currentA: entry.avgCurrentA ?? null,
	}));
}

function reading(value: number | null) {
	return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

export function powerSeries(
	samples: readonly TelemetryPoint[],
	range: TrendRange,
	end: number,
) {
	const duration = trendWindows[range];
	const start = end - duration;
	const unique = new Map<number, TelemetryPoint>();
	for (const { timestamp, powerW, currentA } of samples) {
		if (!Number.isFinite(timestamp) || timestamp < start || timestamp > end) continue;
		const point = { timestamp, powerW: reading(powerW), currentA: reading(currentA) };
		if (point.powerW !== null || point.currentA !== null) unique.set(timestamp, point);
	}
	const points = [...unique.values()]
		.sort((a, b) => a.timestamp - b.timestamp)
		.map((point) => ({ ...point, x: (100 * (point.timestamp - start)) / duration }));
	function metric(key: "powerW" | "currentA") {
		const values = points.map((p) => p[key]).filter((v) => v !== null);
		const maximum = Math.max(0, ...values);
		const intervals = scaleTicks.length - 1;
		const magnitude = 10 ** Math.floor(Math.log10((maximum || 1) / intervals));
		const step = maximum ? Math.ceil(maximum / (intervals * magnitude)) * magnitude : 0;
		const peak = step * intervals || 1;
		const labels = !values.length
			? []
			: scaleTicks
					.map((y, i) => ({
						y,
						value: (intervals - i) * step,
					}))
					.filter((tick) => step > 0 || tick.y === 100);
		const segments: [number, number][][] = [];
		let segment: [number, number][] = [];
		for (const point of points) {
			const value = point[key];
			if (value === null) {
				segment = [];
				continue;
			}
			if (!segment.length) segments.push(segment);
			segment.push([point.x, 100 * (1 - value / peak)]);
		}
		const path = segments.map((line) => "M" + line.join(" L")).join(" ");
		const area =
			key === "powerW"
				? segments
						.map((line) => {
							const first = line[0][0];
							const last = line[line.length - 1][0];
							return "M" + first + ",100 L" + line.join(" L") + " L" + last + ",100 Z";
						})
						.join(" ")
				: "";
		return { key, path, area, peak, labels, available: values.length > 0 };
	}
	return {
		points,
		series: [metric("powerW"), metric("currentA")],
		times: scaleTicks.map((x) => ({ x, timestamp: start + (duration * x) / 100 })),
	};
}
