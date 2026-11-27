"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Camera, DoorOpen, Thermometer, X } from "lucide-react";
import { TRANSLATIONS, interpolate } from "@/lib";
import { useUiStore } from "@/store";
import { Button } from "../../Action/Button";
import { StatusBadge } from "../../Display/StatusBadge";
import type { ComingSoonModalProps } from "./ComingSoonModal.interface";

const icons = {
	hvac: Thermometer,
	cctv: Camera,
	access: DoorOpen,
	lighting: ArrowUpRight,
};

export function ComingSoonModal({ className }: ComingSoonModalProps) {
	const { isOpen, payload } = useUiStore((state) => state.comingSoonModal);
	const close = useUiStore((state) => state.closeComingSoonModal);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const ModuleIcon = payload ? icons[payload.category] : ArrowUpRight;
	const category = payload ? t.categories[payload.category] : "";
	const title = payload ? t.systems[payload.category] : "";
	const note = payload ? t.comingSoon.notes[payload.category] : "";

	return (
		<AnimatePresence>
			{isOpen && payload && (
				<motion.div
					className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/80 p-4"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					onMouseDown={(event) => {
						if (event.target === event.currentTarget) close();
					}}
				>
					<motion.section
						role="dialog"
						aria-modal="true"
						aria-labelledby="coming-soon-title"
						initial={{ opacity: 0, scale: 0.96 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.98 }}
						transition={{ duration: 0.15, ease: "easeOut" }}
						className={`w-full max-w-105 rounded-lg border border-border-subtle bg-bg-surface p-6 ${className ?? ""}`}
					>
						<div className="flex items-start justify-between">
							<span className="flex h-10 w-10 items-center justify-center rounded-md border border-border-subtle bg-bg-elevated text-signal-amber">
								<ModuleIcon size={18} strokeWidth={1.75} />
							</span>
							<button
								type="button"
								aria-label={t.comingSoon.closeDialog}
								onClick={close}
								className="rounded p-1 text-text-muted hover:bg-bg-elevated hover:text-text-primary"
							>
								<X size={18} strokeWidth={1.75} />
							</button>
						</div>
						<div className="mt-5 flex items-center gap-2">
							<h2
								id="coming-soon-title"
								className="text-lg font-semibold tracking-tight"
							>
								{title}
							</h2>
							<StatusBadge status="soon" label={t.comingSoon.soon} />
						</div>
						<p className="mt-3 text-sm leading-6 text-text-secondary">{note}</p>
						<div className="mt-5 border-t border-border-subtle pt-4">
							<p className="text-[11px] uppercase tracking-[0.08em] text-text-muted">
								{t.comingSoon.moduleStatus}
							</p>
							<p className="mt-2 text-sm text-text-primary">
								{interpolate(t.comingSoon.rollout, { category })}
							</p>
						</div>
						<Button className="mt-6 w-full" variant="primary" onClick={close}>
							{t.comingSoon.understood}
						</Button>
					</motion.section>
				</motion.div>
			)}
		</AnimatePresence>
	);
}
