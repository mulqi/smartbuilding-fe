"use client";

import "./EnergyChart.css";
import type { EnergyChartProps } from "./EnergyChart.interface";
import { useMemo, useState } from "react";
import { PanelCard } from "@/components/core";
import { formatClock, formatReading, powerSeries, TRANSLATIONS } from "@/lib";
import { useBuildingStore } from "@/store";
import { OverviewSection } from "../OverviewSection";

export function EnergyChart({ locale, metrics }: EnergyChartProps) {
	const entries = useBuildingStore((state) => state.telemetrySummary);
	const { points, peak } = useMemo(() => powerSeries(entries), [entries]);
	const [hover, setHover] = useState<number | null>(null);
	const { floors, total, building } = metrics;
	const { ringkasan: t, overview } = TRANSLATIONS[locale];
	const clock = (time: number) => formatClock(time, locale, building?.timezone);
	const current = points.find((point) => point.time === hover) ?? points.at(-1);
	const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
	const maximum = Math.max(1, ...floors.map((floor) => floor.watts));

	return (
		<OverviewSection locale={locale} label="history" title={t.usage}>
			<div className="grid grid-cols-12 gap-4">
				<PanelCard className="col-span-12 flex min-w-0 flex-col rounded-xl xl:col-span-7">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h3 className="text-[15px] font-semibold">{t.trend}</h3>
						<span className="rounded bg-bg-elevated px-2 py-1 text-xs">{t.period}</span>
					</div>
					<p className="mt-1 text-xs text-text-secondary">
						{t.average}
						{building?.code && ` · ${building.code}`}
					</p>
					{current ? (
						<figure className="mt-3 font-telemetry text-xs">
							<figcaption className="flex justify-end">
								<span className="power-reading rounded-md px-3 py-1">
									{clock(current.time)} · {formatReading(current.watts, locale)} W
								</span>
							</figcaption>
							<div className="mt-3 flex gap-3">
								<div className="flex flex-col justify-between text-right text-text-secondary">
									{[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
										<span key={ratio}>{formatReading(peak * ratio, locale, 2)}</span>
									))}
								</div>
								<div
									className="power-plot relative my-2 h-36 min-w-0 flex-1"
									onPointerLeave={() => setHover(null)}
								>
									<svg
										aria-hidden="true"
										viewBox="0 0 100 100"
										preserveAspectRatio="none"
										className="absolute size-full"
									>
										{[0, 25, 50, 75, 100].map((y) => (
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
										{points.length > 1 && (
											<>
												<polygon
													points={`0,100 ${line} 100,100`}
													fill="currentColor"
													opacity=".09"
												/>
												<polyline
													points={line}
													fill="none"
													stroke="currentColor"
													strokeWidth="2"
													vectorEffect="non-scaling-stroke"
												/>
											</>
										)}
									</svg>
									{points.map(({ time, watts, x, y }) => (
										<button
											key={time}
											type="button"
											aria-label={`${clock(time)} · ${formatReading(watts, locale)} W`}
											onFocus={() => setHover(time)}
											onPointerEnter={() => setHover(time)}
											onClick={() => setHover(time)}
											className="absolute inset-y-0 -translate-x-1/2 focus-visible:outline"
											style={{ left: x + "%", width: Math.min(8, 100 / points.length) + "%" }}
										>
											<span
												className="absolute left-1/2 size-2 -translate-1/2 rounded-full border border-bg-surface bg-current"
												style={{ top: y + "%" }}
											/>
										</button>
									))}
								</div>
							</div>
							<div className="relative ml-10 h-4 text-text-secondary">
								{points
									.filter(
										({ x }, i) =>
											i === 0 ||
											i === points.length - 1 ||
											(x < 84 && i % Math.ceil(points.length / 4) === 0),
									)
									.map(({ time, x }) => (
										<span
											key={time}
											className="absolute"
											style={{ left: x + "%", transform: `translateX(-${x}%)` }}
										>
											{clock(time)}
										</span>
									))}
							</div>
							<p className="mt-1 text-center text-text-secondary">
								{t.hour}
								{building?.timezone && ` · ${building.timezone}`}
							</p>
						</figure>
					) : (
						<p className="power-empty">{overview.noEnergy}</p>
					)}
				</PanelCard>
				<PanelCard className="col-span-12 flex min-w-0 flex-col rounded-xl xl:col-span-5">
					<h3 className="text-[15px] font-semibold">{t.floorPower}</h3>
					<p className="mt-1 text-xs text-text-secondary">{t.estimate} (W)</p>
					{!floors.length && <p className="power-empty">{t.noFloors}</p>}
					{floors.map(({ name, watts, zones }) => (
						<div key={name} className="power-floor mt-4 text-xs">
							<div className="flex justify-between gap-2 font-semibold">
								{name}
								<span className="shrink-0 font-telemetry">
									{formatReading(watts, locale)} W
								</span>
							</div>
							<div className="power-track my-1.5 h-2 rounded-full">
								<div
									className="h-full rounded-full"
									style={{ width: (watts / maximum) * 100 + "%" }}
								/>
							</div>
							<p className="truncate text-text-secondary">{zones.join(", ")}</p>
						</div>
					))}
					<div className="mt-4 flex justify-between border-t border-border-subtle pt-3 text-xs font-semibold">
						{t.total}
						<span className="font-telemetry text-overview-accent">
							{floors.length ? formatReading(total.watts, locale) : "–"} W
						</span>
					</div>
				</PanelCard>
			</div>
		</OverviewSection>
	);
}
