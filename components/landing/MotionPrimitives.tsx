"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";
import type { PropsWithChildren } from "react";

interface RevealProps extends PropsWithChildren {
	className?: string;
	delay?: number;
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
	const reducedMotion = useReducedMotion();
	return (
		<motion.div
			className={className}
			initial={reducedMotion ? false : { opacity: 0, y: 12 }}
			whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
			viewport={{ once: true, amount: "some" }}
			transition={{ duration: 0.42, delay, ease: "easeOut" }}
		>
			{children}
		</motion.div>
	);
}

export function MotionCard({ children, ...props }: PropsWithChildren<HTMLMotionProps<"article">>) {
	const reducedMotion = useReducedMotion();
	return (
		<motion.article
			{...props}
			initial={reducedMotion ? false : { opacity: 0, y: 8 }}
			whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
			viewport={{ once: true, amount: "some" }}
			transition={{ duration: 0.35, ease: "easeOut" }}
		>
			{children}
		</motion.article>
	);
}
