import type { TelemetrySummaryEntry } from "@/types";
import type { Locale } from "../i18n";

export function formatReading(value: number, locale: Locale) {
	return value.toLocaleString(locale, { maximumFractionDigits: 3 });
}

export function hourlyEnergy(entries: TelemetrySummaryEntry[], locale: Locale) {
	const readings = entries
		.map(({ recordedHour, kWh }) => ({ time: Date.parse(recordedHour), kWh }))
		.filter(({ time, kWh }) => Number.isFinite(time) && Number.isFinite(kWh) && kWh >= 0)
		.sort((a, b) => a.time - b.time);
	const peak = Math.max(0, ...readings.map(({ kWh }) => kWh));
	const clock = new Intl.DateTimeFormat(locale, {
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	});

	return readings.map(({ time, kWh }) => ({
		time,
		label: clock.format(time),
		value: formatReading(kWh, locale),
		height: peak ? (kWh / peak) * 100 : 0,
	}));
}
