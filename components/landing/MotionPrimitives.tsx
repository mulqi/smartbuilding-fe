"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { HTMLAttributes, PropsWithChildren } from "react";

const revealEase = [0.22, 1, 0.36, 1] as const;

interface RevealProps extends PropsWithChildren {
	className?: string;
	delay?: number;
}

export function Reveal({
	children,
	className,
	delay = 0,
}: RevealProps) {
	const reduceMotion = useReducedMotion();

	return (
		<motion.div
			className={className}
			initial={reduceMotion ? false : { opacity: 0, y: 16 }}
			whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
			viewport={{ once: true, amount: 0.15 }}
			transition={{ duration: 0.6, delay, ease: revealEase }}
		>
			{children}
		</motion.div>
	);
}

export function MotionCard({
	children,
	className,
	style,
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
	const reduceMotion = useReducedMotion();

	return (
		<motion.article
			className={className}
			style={style}
			initial={reduceMotion ? false : { opacity: 0, y: 12 }}
			whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
			viewport={{ once: true, amount: 0.15 }}
			whileHover={reduceMotion ? undefined : { y: -2 }}
			transition={{ duration: 0.25, ease: revealEase }}
		>
			{children}
		</motion.article>
	);
}
