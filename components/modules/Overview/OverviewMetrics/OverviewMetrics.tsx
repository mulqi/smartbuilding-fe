"use client";

import type { OverviewMetricsProps } from "./OverviewMetrics.interface";
import { Activity, AlertTriangle, Building2, Lightbulb, Wallet, Zap } from "lucide-react";
import { MetricCounter, StatusBadge } from "@/components/core";
import { formatClock, formatReading, interpolate, TRANSLATIONS } from "@/lib";
import { useBuildingStore } from "@/store";
import { OverviewSection } from "../OverviewSection";

export function OverviewMetrics({ locale, metrics }: OverviewMetricsProps) {
	const { building, total, floors, telemetryUpdatedAt, lastSyncedAt, measured, energy } = metrics;
	const connected = useBuildingStore((state) => state.connectionStatus === "connected");
	const { overview, ringkasan: t, topbar } = TRANSLATIONS[locale];
	const { powerAvailable, partial, stale, voltage, current, frequency, powerFactor } = metrics;
	const quality = [partial && t.partial, stale && t.stale].filter(Boolean).join(" · ");
	const energyQuality = [metrics.energyPartial && t.partial, metrics.energyStale && t.stale]
		.filter(Boolean).join(" · ");
	const name = building?.code || building?.name || topbar.allBuildings;
	return (
		<>
			<header>
				<p className="text-[10px] font-semibold uppercase tracking-widest text-overview-accent">
					{t.operations} / {name}
				</p>
				<h1 className="mt-1 text-xl font-semibold tracking-tight md:text-3xl">
					{overview.title}
				</h1>
				<p className="mt-1 text-sm text-text-secondary">{overview.subtitle}</p>
				<div className="mt-3 flex flex-wrap items-center justify-between gap-4 rounded-xl overview-banner p-4">
					<div className="flex items-center gap-3">
						<Building2 size={18} strokeWidth={1.75} />
						<div>
							<h2 className="text-xl font-semibold">{name}</h2>
							<p className="text-xs">
								{interpolate(t.floors, { count: floors.length })} · {total.count}{" "}
								{t.lightPoints}
							</p>
						</div>
					</div>
					<div className="flex flex-wrap items-center gap-2 text-xs">
						<StatusBadge
							status={connected ? "online" : "offline"}
							className="overview-connection"
							label={connected ? topbar.brokerCompactOnline : topbar.brokerCompactOffline}
						/>
						{([[t.sample, telemetryUpdatedAt], [t.synced, lastSyncedAt]] as const).map(([label, time]) => (
							<span key={label}>
								{label}{" "}
								{time == null ? "—" : (
									<time className="font-telemetry" dateTime={new Date(time).toISOString()}>
										{formatClock(time, locale, building?.timezone, true)}
									</time>
								)}
							</span>
						))}
					</div>
					<div className="text-right">
						<p className="text-[10px] font-semibold uppercase tracking-widest">{t.lights}</p>
						<span className="font-telemetry text-sm">{interpolate(t.lightCount, { on: total.on, count: total.count })}</span>
					</div>
				</div>
			</header>
			<OverviewSection locale={locale} label="condition" title={t.now}>
				<div
					className="flex flex-wrap gap-2 font-telemetry text-xs text-text-secondary"
					title={quality || (frequency === null && powerFactor === null ? t.missing : t.meter)}
				>
					{metrics.overPower && (
						<span role="alert" className="inline-flex items-center gap-1 rounded bg-signal-crimson/10 px-2 py-1 text-signal-crimson">
							<AlertTriangle size={14} aria-hidden="true" />
							{t.overPower}
						</span>
					)}
					<span className="rounded bg-bg-elevated px-2 py-1">{formatReading(frequency, locale, 2)} Hz</span>
					<span className="rounded bg-bg-elevated px-2 py-1">PF {formatReading(powerFactor, locale, 2)}</span>
				</div>
				<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
					<MetricCounter
						label={overview.totalPower}
						icon={Zap}
						tone="positive"
						value={powerAvailable ? formatReading(measured, locale) : "—"}
						suffix="W"
						detail={powerAvailable ? quality || t.power : t.missing}
					/>
					<MetricCounter
						label={overview.activeDevices}
						icon={Lightbulb}
						tone="info"
						value={total.on}
						suffix={`/ ${total.count}`}
						detail={t.points}
					/>
					<MetricCounter
						label={t.voltage}
						icon={Activity}
						value={`${formatReading(voltage, locale)} V / ${formatReading(current, locale, 3)} A`}
						detail={voltage === null && current === null ? t.missing : quality || t.meter}
					/>
					<MetricCounter
						label={t.energy}
						icon={Wallet}
						tone="energy"
						value={formatReading(energy, locale, 3)}
						suffix="kWh"
						detail={energy === null ? t.missing : [t.period, energyQuality].filter(Boolean).join(" · ")}
					/>
				</div>
			</OverviewSection>
		</>
	);
}
