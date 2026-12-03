"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib";
import type { SelectProps } from "./Select.interface";

export function Select({
	options,
	value,
	onChange,
	"aria-label": ariaLabel,
	title,
	disabled = false,
	placeholder,
	className,
}: SelectProps) {
	const rootRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const listId = useId();
	const [open, setOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(() =>
		Math.max(
			0,
			options.findIndex((option) => option.value === value),
		),
	);
	const selected = options.find((option) => option.value === value);

	useEffect(() => {
		if (!open) return;
		const closeOutside = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!rootRef.current?.contains(event.target)
			) {
				setOpen(false);
			}
		};
		document.addEventListener("pointerdown", closeOutside);
		return () => document.removeEventListener("pointerdown", closeOutside);
	}, [open]);

	useEffect(() => {
		if (open) optionRefs.current[activeIndex]?.focus();
	}, [activeIndex, open]);

	const openAtSelection = () => {
		const index = options.findIndex((option) => option.value === value);
		setActiveIndex(index < 0 ? 0 : index);
		setOpen(true);
	};

	const moveActive = (direction: 1 | -1) => {
		if (!options.length) return;
		let next = activeIndex;
		for (let count = 0; count < options.length; count += 1) {
			next = (next + direction + options.length) % options.length;
			if (!options[next].disabled) break;
		}
		setActiveIndex(next);
	};

	const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			if (!open) openAtSelection();
			else moveActive(event.key === "ArrowDown" ? 1 : -1);
		} else if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			if (open) setOpen(false);
			else openAtSelection();
		}
	};

	const handleOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			moveActive(event.key === "ArrowDown" ? 1 : -1);
		} else if (event.key === "Home" || event.key === "End") {
			event.preventDefault();
			const index =
				event.key === "Home"
					? options.findIndex((option) => !option.disabled)
					: options.findLastIndex((option) => !option.disabled);
			if (index >= 0) setActiveIndex(index);
		} else if (event.key === "Escape") {
			event.preventDefault();
			setOpen(false);
			triggerRef.current?.focus();
		} else if (event.key === "Tab") {
			setOpen(false);
		}
	};

	return (
		<div ref={rootRef} className="relative min-w-0">
			<button
				ref={triggerRef}
				type="button"
				aria-label={ariaLabel}
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-controls={listId}
				title={title}
				disabled={disabled}
				onClick={() => (open ? setOpen(false) : openAtSelection())}
				onKeyDown={handleTriggerKeyDown}
				className={cn(
					"h-10 w-full min-w-0 inline-flex items-center justify-between gap-2 rounded-md border border-border-subtle bg-bg-primary px-3 text-left text-sm text-text-primary outline-none transition-colors hover:border-border-active focus-visible:border-border-active disabled:cursor-not-allowed disabled:opacity-60",
					className,
				)}
			>
				<span className="min-w-0 truncate">
					{selected?.label ?? placeholder ?? ""}
				</span>
				<ChevronDown
					size={14}
					className={cn(
						"shrink-0 text-text-muted transition-transform",
						open && "rotate-180",
					)}
					strokeWidth={1.75}
					aria-hidden="true"
				/>
			</button>
			{open && (
				<div
					id={listId}
					role="listbox"
					aria-label={ariaLabel}
					className="absolute left-0 right-0 top-full z-90 mt-1 max-h-60 overflow-y-auto rounded-md border border-border-subtle bg-bg-surface p-1"
				>
					{options.map((option, index) => (
						<button
							key={`${option.value}-${index}`}
							ref={(node) => {
								optionRefs.current[index] = node;
							}}
							type="button"
							role="option"
							aria-selected={option.value === value}
							disabled={option.disabled}
							tabIndex={index === activeIndex ? 0 : -1}
							onFocus={() => setActiveIndex(index)}
							onKeyDown={handleOptionKeyDown}
							onClick={() => {
								onChange(option.value);
								setOpen(false);
								triggerRef.current?.focus();
							}}
							className="flex min-h-9 w-full items-center justify-between gap-3 rounded px-2.5 py-2 text-left text-xs text-text-secondary outline-none hover:bg-bg-elevated hover:text-text-primary focus-visible:bg-bg-elevated focus-visible:text-text-primary disabled:cursor-not-allowed disabled:opacity-50"
						>
							<span className="min-w-0 truncate">{option.label}</span>
							{option.value === value && (
								<Check
									size={14}
									className="shrink-0 text-signal-emerald"
									strokeWidth={1.75}
								/>
							)}
						</button>
					))}
				</div>
			)}
		</div>
	);
}
