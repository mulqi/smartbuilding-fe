"use client";

import type { SubsystemCardsProps } from "./SubsystemCards.interface";
import Link from "next/link";
import { StatusBadge } from "@/components/core";
import { SUBSYSTEMS, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { SystemCategory } from "@/types";

const categories = Object.keys(SUBSYSTEMS) as SystemCategory[];
const cardStyle =
	"flex min-w-0 flex-col items-start justify-between gap-3 rounded-lg border border-border-subtle bg-bg-surface p-4 text-left transition-colors duration-150 hover:border-border-active";

export function SubsystemCards({ locale }: SubsystemCardsProps) {
	const t = TRANSLATIONS[locale];
	const openComingSoonModal = useUiStore((state) => state.openComingSoonModal);

	return (
		<div role="group" aria-label={t.overview.systemsOverview}
			className="grid grid-cols-2 gap-4 xl:grid-cols-4">
			{categories.map((category) => {
				const active = category === "lighting";
				const title = t.systems[category];
				const content = (
					<>
						<span className="text-[15px] font-medium">{title}</span>
						<StatusBadge
							status={active ? "online" : "soon"}
							label={active ? t.overview.systemActive : t.overview.systemPhaseTwo}
							className="uppercase"
						/>
					</>
				);

				return active ? (
					<Link key={category} href="/lighting" className={cardStyle}>
						{content}
					</Link>
				) : (
					<button
						key={category}
						type="button"
						className={cardStyle}
						onClick={() => openComingSoonModal({
							title, category, note: t.comingSoon.notes[category],
						})}
					>
						{content}
					</button>
				);
			})}
		</div>
	);
}
