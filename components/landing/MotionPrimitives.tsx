import type { HTMLAttributes, PropsWithChildren } from "react";

interface RevealProps extends PropsWithChildren {
	className?: string;
	delay?: number;
}

export function Reveal({ children, className }: RevealProps) {
	return <div className={className}>{children}</div>;
}

export function MotionCard({
	children,
	...props
}: PropsWithChildren<HTMLAttributes<HTMLElement>>) {
	return <article {...props}>{children}</article>;
}
