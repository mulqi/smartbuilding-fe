"use client";

import { useMemo, useState } from "react";
import { PanelCard } from "@/components/core";
import {
	formatClock,
	formatReading,
	powerSeries,
	scaleTicks,
	scheduleTimezone,
	TRANSLATIONS,
	trendWindows,
} from "@/lib";
import type { TrendRange } from "@/types";
import type { PowerTrendChartProps } from "./PowerTrendChart.interface";

export function PowerTrendChart({
	locale,
	timezone,
	samples,
	range,
	setRange,
	end,
	failed,
	loading,
}: PowerTrendChartProps) {
	const t = TRANSLATIONS[locale].ringkasan;
	const { points, series, times } = useMemo(
		() => powerSeries(samples, range, end),
		[samples, range, end],
	);
	const hasReadings = series.some((metric) => metric.available);
	const [hover, setHover] = useState<number | null>(null);
	const index = points.findIndex((p) => p.timestamp === hover);
	const selected = points[index];
	const weekly = range === "7h";
	const zone = scheduleTimezone(timezone);
	const date = useMemo(() => {
		try {
			return new Intl.DateTimeFormat(locale, {
				day: "numeric",
				month: "short",
				timeZone: timezone,
			});
		} catch {
			return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
		}
	}, [locale, timezone]);
	const clock = (time: number) => formatClock(time, locale, timezone);
	const scaleFormat = useMemo(
		() =>
			new Intl.NumberFormat(locale, {
				maximumSignificantDigits: 4,
			}),
		[locale],
	);
	const reading = (value: number | null, digits: number) => {
		if (value === null) return "—";
		return value < 10 ** -digits ? scaleFormat.format(value) : formatReading(value, locale, digits);
	};
	const describe = (point: (typeof points)[number]) =>
		[
			(weekly || range === "24h") && date.format(point.timestamp),
			clock(point.timestamp),
			reading(point.powerW, 1) + " W",
			reading(point.currentA, 3) + " A",
			point.partial && t.partial,
			point.stale && t.stale,
		]
			.filter(Boolean)
			.join(" · ");
	const selectPoint = (event: React.PointerEvent<HTMLDivElement>) => {
		const box = event.currentTarget.getBoundingClientRect();
		const x = (100 * (event.clientX - box.left)) / box.width;
		setHover(
			points.reduce((a, b) => (Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b)).timestamp,
		);
	};
	const axis = (side: number) => (
		<div className="power-axis">
			{series[side].labels.map(({ y, value }) => (
				<span key={y} style={{ top: y + "%" }}>
					{scaleFormat.format(value)}
				</span>
			))}
		</div>
	);
	return (
		<PanelCard className="col-span-12 min-w-0 rounded-xl xl:col-span-7">
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div>
					<h3 className="text-base font-bold">{t.trend}</h3>
					<p className="mt-1 text-xs text-text-secondary">
						{t.allReadings} · {range === "15m" || range === "1h" ? t.live : t.average}
					</p>
				</div>
				<div role="group" aria-label={t.hour} className="flex rounded-lg bg-bg-elevated p-1">
					{(Object.keys(trendWindows) as TrendRange[]).map((option) => (
						<button
							key={option}
							type="button"
							aria-pressed={range === option}
							title={t.ranges[option]}
							aria-label={t.ranges[option]}
							onClick={() => {
								setHover(null);
								setRange(option);
							}}
							className="rounded-md px-2.5 py-1 text-xs font-semibold text-text-secondary aria-pressed:bg-bg-surface aria-pressed:text-overview-accent"
						>
							{option}
						</button>
					))}
				</div>
			</div>
			<figure className="mt-3">
				<figcaption className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
					{series.map(({ key }) => (
						<span key={key} className="flex items-center gap-1">
							<span
								className="w-4 border-t-[3px]"
								style={{ borderColor: "var(--" + key + ")" }}
							/>
							{key === "powerW" ? t.activePower : t.currentLabel}
						</span>
					))}
					{points.some((p) => p.partial) && <span>{t.partial}</span>}
					{points.some((p) => p.stale) && <span>{t.stale}</span>}
					{hasReadings && !series[1].available && <span>{t.missingCurrent}</span>}
				</figcaption>
				<div className="power-grid mt-2 font-telemetry text-[11px] text-text-secondary">
					<span className="text-right">W</span>
					<span />
					<span>A</span>
					{axis(0)}
					<div className="power-plot">
						<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
							{series[0].area && <path d={series[0].area} fill="var(--powerW)" opacity=".1" />}
							{scaleTicks.map((y) => (
								<line
									key={y}
									x1="0"
									x2="100"
									y1={y}
									y2={y}
									stroke="var(--border-active)"
									strokeDasharray="3 4"
									vectorEffect="non-scaling-stroke"
								/>
							))}
							{series.map(
								({ key, path, available }) =>
									available && (
										<path
											key={key}
											d={path}
											stroke={"var(--" + key + ")"}
											fill="none"
											strokeWidth="2"
											strokeDasharray={key === "currentA" ? "5 3" : undefined}
											vectorEffect="non-scaling-stroke"
										/>
									),
							)}
						</svg>
						{!hasReadings ? (
							<p role="status" className="power-message">
								{loading ? t.loadingTrend : failed ? t.historyFailed : t.noReadings}
							</p>
						) : (
							<>
								{series.map(({ key, peak }) =>
									points.map((point, i) => {
										const value = point[key];
										if (
											value === null ||
											(point !== selected &&
												(points[i - 1]?.[key] != null || points[i + 1]?.[key] != null))
										)
											return null;
										return (
											<span
												key={key + point.timestamp}
												className="power-dot"
												style={{
													left: point.x + "%",
													top: 100 * (1 - value / peak) + "%",
													background: "var(--" + key + ")",
												}}
											/>
										);
									}),
								)}
								{selected && (
									<>
										<span
											className="absolute inset-y-0 border-l border-dashed border-text-muted"
											style={{ left: selected.x + "%" }}
										/>
										<span
											className="power-reading absolute -top-3 z-10 rounded-md p-2"
											style={{
												left: selected.x + "%",
												transform: "translateX(-" + selected.x + "%)",
											}}
										>
											{describe(selected)}
										</span>
									</>
								)}
								<div
									role="slider"
									tabIndex={0}
									aria-label={t.trend}
									aria-valuemin={0}
									aria-valuemax={points.length - 1}
									aria-valuenow={selected ? index : points.length - 1}
									aria-valuetext={describe(selected ?? points[points.length - 1])}
									className="absolute inset-0 cursor-crosshair touch-pan-y"
									onFocus={() => setHover((value) => value ?? points.at(-1)!.timestamp)}
									onBlur={() => setHover(null)}
									onPointerLeave={(event) => {
										if (event.pointerType === "mouse") setHover(null);
									}}
									onPointerMove={selectPoint}
									onPointerDown={selectPoint}
									onKeyDown={(e) => {
										const next = (
											{
												ArrowLeft: index - 1,
												ArrowRight: index + 1,
												Home: 0,
												End: points.length - 1,
											} as Record<string, number>
										)[e.key];
										if (typeof next === "number") {
											e.preventDefault();
											setHover(
												points[Math.min(points.length - 1, Math.max(0, next))].timestamp,
											);
										}
									}}
								/>
							</>
						)}
					</div>
					{axis(1)}
					<div className="power-times" data-dates={range === "24h"}>
						{times.map(({ timestamp, x }) => (
							<span key={x} style={{ left: x + "%", transform: "translateX(-" + x + "%)" }}>
								{weekly ? date.format(timestamp) : clock(timestamp)}
								{range === "24h" && (x === 0 || x === 100) && (
									<span className="block">{date.format(timestamp)}</span>
								)}
							</span>
						))}
					</div>
				</div>
				<p className="mt-2 text-center text-xs text-text-secondary">
					{t.hour} ({zone}) · {t.ranges[range]}
					{hasReadings && points.length === 1 && " · " + t.firstSample}
				</p>
				{failed && hasReadings && (
					<p role="status" className="overview-warning text-xs">
						{t.historyFailed}
					</p>
				)}
			</figure>
		</PanelCard>
	);
}
