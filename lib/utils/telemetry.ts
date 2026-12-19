import type {
	BuildingOverview,
	MeterUpdatedEvent,
	TelemetryPoint,
	SwitchableDevice,
	PowerTrendPoint,
	TelemetrySummaryEntry,
	TrendRange,
} from "@/types";
import type { Locale } from "../i18n";

export function formatReading(value: number | null, locale: Locale, digits = 1) {
	if (value === null || !Number.isFinite(value)) return "—";
	return value.toLocaleString(locale, { maximumFractionDigits: digits });
}

export function formatClock(time: number, locale: Locale, timeZone?: string, seconds = false) {
	const options = { hour: "2-digit", minute: "2-digit", second: seconds ? "2-digit" : undefined, hourCycle: "h23" } as const;
	try {
		return new Date(time).toLocaleTimeString(locale, { ...options, timeZone });
	} catch {
		return new Date(time).toLocaleTimeString(locale, options);
	}
}

function sumAvailable(values: (number | null)[]) {
	const available = values.filter((value) => value !== null);
	return {
		value: available.length ? available.reduce((sum, value) => sum + value, 0) : null,
		partial: available.length < values.length,
	};
}

export function summarizeLights(lights: SwitchableDevice[]) {
	const readings = lights.map((light) =>
		light.wattAvailable ? reading(light.currentWatt ?? null) : null,
	);
	const { value, partial } = sumAvailable(readings);
	return {
		on: lights.filter((light) => light.actualState).length,
		count: lights.length,
		watts: value,
		partial,
		estimated: lights.some((light, i) => readings[i] !== null &&
			(light.wattSource === "learned" || light.wattSource === "rated")),
	};
}

export function formatDevicePower(device: SwitchableDevice, online: boolean, locale: Locale) {
	const { watts, estimated } = summarizeLights([device]);
	if (!online || watts === null) return "— W";
	return `${estimated ? "≈ " : ""}${formatReading(watts, locale)} W`;
}

export function summarizeEnergy(entries: TelemetrySummaryEntry[]) {
	const { value, partial } = sumAvailable(entries.map((entry) => reading(entry.kWh)));
	return {
		energy: value,
		energyPartial: partial || entries.some((entry) => entry.partial),
		energyStale: entries.some((entry) => entry.stale),
	};
}

export function meterMetrics(
	meters: MeterUpdatedEvent[],
	summary: BuildingOverview["summary"] | null,
	nodeCount: number,
) {
	const { value, partial } = sumAvailable(meters.map((m) =>
		m.powerAvailable ? reading(m.watts) : null,
	));
	const measured = summary?.powerAvailable === false ? null :
		meters.length ? value : reading(summary?.totalCurrentWatts ?? null);
	// Voltage, frequency, PF and current have no defined multi-meter aggregate.
	const single = meters.length === 1 && nodeCount <= 1 ? meters[0] : null;
	return {
		measured,
		overPower: meters.some((meter) => meter.alarms?.includes("OVER_POWER")),
		powerAvailable: measured !== null,
		partial: !!summary?.partial || partial || meters.some((m) => m.partial) ||
			(meters.length > 0 && meters.length < nodeCount),
		stale: !!summary?.stale || meters.some((m) => m.stale),
		sampledAt: meters.length ? Math.max(...meters.map((m) => Date.parse(m.sampledAt))) : null,
		voltage: reading(single?.voltage ?? null),
		current: reading(single?.current ?? null),
		frequency: reading(single?.frequency ?? null),
		powerFactor: reading(single?.powerFactor ?? null),
	};
}

export const scaleTicks = [0, 25, 50, 75, 100] as const;

const hour = 3_600_000;
const shortInterval = 10_000;
export const trendWindows: Record<TrendRange, number> = {
	"15m": hour / 4,
	"1h": hour,
	"24h": 24 * hour,
	"7h": 168 * hour,
};

export function hourlyPoints(entries: TelemetrySummaryEntry[]): PowerTrendPoint[] {
	return entries.map((entry) => ({
		timestamp: Date.parse(entry.recordedHour),
		powerW: entry.avgWatt,
		currentA: entry.avgCurrentA ?? null,
		partial: entry.partial,
		stale: entry.stale,
	}));
}

export function historyPoints(history: TelemetryPoint[]): PowerTrendPoint[] {
	const points: PowerTrendPoint[] = [];
	for (const sample of history) {
		if (sample.timestamp === null || !Number.isFinite(sample.timestamp)) continue;
		const { timestamp, watts, current, partial, stale } = sample;
		points.push({ timestamp, powerW: watts, currentA: current, partial, stale });
	}
	return points;
}

export function shortTrendPoints(history: PowerTrendPoint[], live: PowerTrendPoint[]) {
	// Keep explicit server gaps and quality flags when receipt times drift within a slot.
	const slots = new Map<number, PowerTrendPoint>();
	for (const point of live) slots.set(Math.floor(point.timestamp / shortInterval), point);
	for (const point of history) slots.set(Math.floor(point.timestamp / shortInterval), point);
	return [...slots.values()].sort((a, b) => a.timestamp - b.timestamp);
}

function reading(value: number | null) {
	return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

export function powerSeries(
	samples: readonly PowerTrendPoint[],
	range: TrendRange,
	end: number,
) {
	const duration = trendWindows[range];
	const start = end - duration;
	const unique = new Map<number, PowerTrendPoint>();
	for (const sample of samples) {
		const { timestamp, powerW, currentA } = sample;
		if (!Number.isFinite(timestamp) || timestamp < start || timestamp > end) continue;
		unique.set(timestamp, { ...sample, powerW: reading(powerW), currentA: reading(currentA) });
	}
	const interval = range === "15m" || range === "1h" ? shortInterval : hour;
	const ordered = [...unique.values()].sort((a, b) => a.timestamp - b.timestamp);
	// A missing bucket must break both the SVG stroke and its fill, even when omitted by the API.
	const points = ordered.flatMap((point, i): PowerTrendPoint[] => {
		const previous = ordered[i - 1];
		if (!previous) return [point];
		const nextSlot = Math.floor(previous.timestamp / interval) + 1;
		return Math.floor(point.timestamp / interval) > nextSlot
			? [{ timestamp: nextSlot * interval, powerW: null, currentA: null }, point]
			: [point];
	}).map((point) => ({ ...point, x: (100 * (point.timestamp - start)) / duration }));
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
