"use client";

import type { SubsystemCardsProps } from "./SubsystemCards.interface";
import { Camera, DoorClosed, Thermometer } from "lucide-react";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import { OverviewSection } from "../OverviewSection";

const upcoming = { hvac: Thermometer, cctv: Camera, access: DoorClosed };

export function SubsystemCards({ locale }: SubsystemCardsProps) {
	const t = TRANSLATIONS[locale];
	const open = useUiStore((state) => state.openComingSoonModal);
	return (
		<OverviewSection locale={locale} label="development" title={t.ringkasan.future}>
			<div className="grid gap-4 lg:grid-cols-3">
				{(Object.keys(upcoming) as (keyof typeof upcoming)[]).map((category) => {
					const Icon = upcoming[category];
					const title = t.systems[category];
					return (
						<button
							key={category}
							type="button"
							className="rounded-xl border border-border-subtle bg-bg-surface p-4 text-left hover:border-border-active"
							onClick={() => open({ title, category, note: t.comingSoon.notes[category] })}
						>
							<span className="flex items-center justify-between text-text-secondary">
								<Icon
									className="rounded-lg bg-bg-elevated p-1.5 size-8"
									size={18}
									strokeWidth={1.75}
								/>
								<span className="overview-phase" data-soon={category === "hvac"}>
									{category === "hvac" ? t.sidebar.soon : t.overview.systemPhaseTwo}
								</span>
							</span>
							<span className="mt-2 block text-[15px] font-semibold">{title}</span>
							<span className="text-xs text-text-secondary">{t.ringkasan[category]}</span>
						</button>
					);
				})}
			</div>
		</OverviewSection>
	);
}
