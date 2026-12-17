"use client";

import type { OverviewSectionProps } from "./OverviewSection.interface";
import { TRANSLATIONS } from "@/lib";

const numbers = {
	condition: "01",
	history: "02",
	location: "03",
	quick: "",
	guide: "05",
	development: "06",
};

export function OverviewSection({
	locale,
	label,
	title,
	action,
	children,
}: OverviewSectionProps) {
	return (
		<section className="min-w-0 space-y-3">
			<div className="flex flex-wrap items-end justify-between gap-2">
				<div>
					<p className="text-[10px] font-semibold uppercase tracking-widest text-overview-accent">
						{numbers[label] && `${numbers[label]} / `}
						{TRANSLATIONS[locale].ringkasan[label]}
					</p>
					<h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
				</div>
				{action}
			</div>
			{children}
		</section>
	);
}
