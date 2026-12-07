"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { PropsWithChildren } from "react";

export function MarketingRouteTransition({ children }: PropsWithChildren) {
	const pathname = usePathname();
	const reducedMotion = useReducedMotion();

	return (
		<AnimatePresence mode="wait" initial={false}>
			<motion.div
				key={pathname}
				initial={reducedMotion ? false : { opacity: 0, y: 6 }}
				animate={{ opacity: 1, y: 0 }}
				exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
				transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
			>
				{children}
			</motion.div>
		</AnimatePresence>
	);
}
