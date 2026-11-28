"use client";

import { motion } from "framer-motion";
import { cn, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { TactileSwitchProps } from "./TactileSwitch.interface";

export function TactileSwitch({
	checked,
	disabled = false,
	isSyncing = false,
	onCheckedChange,
	label,
}: TactileSwitchProps) {
	const locale = useUiStore((state) => state.locale);
	const syncingLabel = TRANSLATIONS[locale].devices.synchronizing;
	return (
		<button
			type="button"
			role="switch"
			aria-checked={checked}
			aria-label={label}
			disabled={disabled}
			onClick={() => onCheckedChange(!checked)}
			className={cn(
				"relative inline-flex h-7 w-13 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-border-active",
				checked
					? "border-signal-emerald/50 bg-signal-emerald/20"
					: "border-border-active bg-bg-elevated",
				disabled && "opacity-50",
			)}
		>
			<motion.span
				animate={{ x: checked ? 26 : 3 }}
				transition={{ type: "spring", stiffness: 500, damping: 35 }}
				className={cn(
					"h-5 w-5 rounded-full",
					checked ? "bg-signal-emerald/85" : "bg-text-secondary",
					isSyncing && "animate-pulse",
				)}
			/>
			{isSyncing && (
				<motion.span
					aria-label={syncingLabel}
					animate={{ opacity: [0.5, 1, 0.5] }}
					transition={{ duration: 1.1, repeat: Infinity }}
					className="absolute -right-5 h-2 w-2 rounded-full bg-signal-amber"
				/>
			)}
		</button>
	);
}
