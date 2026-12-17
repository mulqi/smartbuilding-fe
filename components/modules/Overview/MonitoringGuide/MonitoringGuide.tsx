"use client";

import type { MonitoringGuideProps } from "./MonitoringGuide.interface";
import { Layers, Monitor, Zap } from "lucide-react";
import { PanelCard } from "@/components/core";
import { TRANSLATIONS } from "@/lib";
import { OverviewSection } from "../OverviewSection";

export function MonitoringGuide({ locale }: MonitoringGuideProps) {
	const t = TRANSLATIONS[locale].ringkasan;
	const steps = [
		{ icon: Layers, title: t.area, description: t.grouped },
		{ icon: Zap, title: t.panel, description: t.commands },
		{ icon: Monitor, title: t.monitor, description: t.dashboard },
	];
	return (
		<OverviewSection locale={locale} label="guide" title={t.how}>
			<PanelCard>
				<ol className="grid gap-4 lg:grid-cols-3">
					{steps.map(({ title, description, icon: Icon }) => (
						<li
							key={title}
							className="flex items-center gap-3 rounded-lg bg-overview-accent/5 p-3 even:bg-bg-elevated"
						>
							<Icon size={18} strokeWidth={1.75} className="shrink-0 text-overview-accent" />
							<div className="text-xs">
								<h3 className="font-semibold">{title}</h3>
								<p className="mt-1 text-text-secondary">{description}</p>
							</div>
						</li>
					))}
				</ol>
			</PanelCard>
		</OverviewSection>
	);
}
