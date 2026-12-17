"use client";

import type { PowerTrendChartProps } from "./PowerTrendChart.interface";
import { useState } from "react";
import { PanelCard } from "@/components/core";
import { usePowerTrend } from "@/hooks";
import { formatClock, formatReading, TRANSLATIONS } from "@/lib";

export function PowerTrendChart({ locale, building }: PowerTrendChartProps) {
	const { points, ticks, failed } = usePowerTrend();
	const [hover, setHover] = useState<number | null>(null);
	const { ringkasan: t, overview } = TRANSLATIONS[locale];
	const clock = (time: number) => formatClock(time, locale, building?.timezone);
	const current = points.find((point) => point.time === hover) ?? points.at(-1);
	const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
	const labels = points.filter(
		({ x }, i) =>
			i === 0 || i === points.length - 1 || (x < 84 && i % Math.ceil(points.length / 4) === 0),
	);

	return (
		<PanelCard className="col-span-12 flex min-w-0 flex-col rounded-xl xl:col-span-7">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h3 className="text-[15px] font-semibold">{t.trend}</h3>
				<span className="rounded bg-bg-elevated px-2 py-1 text-xs">{t.period}</span>
			</div>
			<p className="mt-1 text-xs text-text-secondary">
				{t.average}
				{building?.code && ` · ${building.code}`}
			</p>
			<figure className="mt-3 font-telemetry text-xs">
				<figcaption className="flex flex-wrap items-center justify-end gap-2">
					{failed && <span className="overview-warning font-sans">{t.historyFailed}</span>}
					<span className="power-reading rounded-md px-3 py-1">
						{current
							? `${clock(current.time)} · ${formatReading(current.watts, locale)} W`
							: "– W"}
					</span>
				</figcaption>
				<div className="power-grid mt-3 text-text-secondary">
					<div className="flex flex-col justify-between text-right">
						{ticks.map(({ y, watts }) => (
							<span key={y}>
								{current ? formatReading(watts, locale, 3) : y === 100 ? "0" : "–"}
							</span>
						))}
					</div>
					<div className="power-plot" onPointerLeave={() => setHover(null)}>
						<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
							{ticks.map(({ y }) => (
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
									<polygon points={`0,100 ${line} 100,100`} fill="currentColor" opacity=".09" />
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
						{!current && !failed && <p className="power-message">{overview.noEnergy}</p>}
						{points.map(({ time, watts, x, y }) => (
							<button
								key={time}
								type="button"
								aria-label={`${clock(time)} · ${formatReading(watts, locale)} W`}
								onFocus={() => setHover(time)}
								onBlur={() => setHover(null)}
								onPointerEnter={() => setHover(time)}
								onClick={() => setHover(time)}
								className="power-sample"
								style={{ left: x + "%", width: Math.min(8, 100 / points.length) + "%" }}
							>
								<span style={{ top: y + "%" }} />
							</button>
						))}
					</div>
					<div className="relative col-start-2 h-4">
						{labels.map(({ time, x }) => (
							<span
								key={time}
								className="absolute"
								style={{ left: x + "%", transform: `translateX(-${x}%)` }}
							>
								{clock(time)}
							</span>
						))}
					</div>
				</div>
				<p className="mt-1 text-center text-text-secondary">
					{points.length === 1
						? t.firstSample
						: [t.hour, building?.timezone].filter(Boolean).join(" · ")}
				</p>
			</figure>
		</PanelCard>
	);
}
