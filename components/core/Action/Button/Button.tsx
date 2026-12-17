import { cn } from "@/lib";
import type { ButtonProps } from "./Button.interface";

export function Button({
	variant = "secondary",
	size = "md",
	className,
	...props
}: ButtonProps) {
	const variants = {
		primary: "bg-accent-primary text-text-on-accent hover:opacity-90",
		secondary:
			"border border-border-subtle bg-bg-surface text-text-primary hover:bg-bg-elevated",
		danger:
			"danger-action border border-signal-crimson/40 bg-signal-crimson/10 text-signal-crimson hover:bg-signal-crimson/15",
		ghost: "text-text-secondary hover:bg-bg-elevated hover:text-text-primary",
	};
	return (
		<button
			className={cn(
				"inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-border-active disabled:opacity-50",
				size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
				variants[variant],
				className,
			)}
			{...props}
		/>
	);
}
