"use client";

import { useLayoutEffect, useId, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "../../Action/Button";
import type { ConfirmDialogProps } from "./ConfirmDialog.interface";
import "./ConfirmDialog.css";

export function ConfirmDialog({
	title,
	icon: Icon,
	children,
	confirmLabel,
	cancelLabel,
	pendingLabel,
	danger,
	disabled,
	onClose,
	onConfirm,
}: ConfirmDialogProps) {
	const dialog = useRef<HTMLDialogElement>(null);
	const locked = useRef(false);
	const [pending, setPending] = useState(false);
	const id = useId();
	useLayoutEffect(() => {
		const element = dialog.current!;
		element.showModal();
		return () => element.close();
	}, []);
	function cancel() {
		if (!locked.current) onClose();
	}
	async function submit() {
		if (locked.current || disabled) return;
		locked.current = true;
		setPending(true);
		try {
			await onConfirm();
		} finally {
			locked.current = false;
			setPending(false);
			onClose();
		}
	}
	return (
		<dialog
			ref={dialog}
			className="confirm-dialog"
			data-danger={danger}
			aria-labelledby={id}
			aria-describedby={id + "-body"}
			aria-busy={pending}
			onCancel={(e) => {
				e.preventDefault();
				cancel();
			}}
			onClick={(e) => {
				if (e.target === e.currentTarget) cancel();
			}}
		>
			<div className="p-5">
				<div className="flex items-center gap-3">
					<span className="confirm-icon">
						<Icon size={18} strokeWidth={1.75} aria-hidden />
					</span>
					<h2 id={id} className="text-lg font-semibold tracking-tight">
						{title}
					</h2>
				</div>
				<div id={id + "-body"} className="my-5 text-sm text-text-secondary">
					{pending ? <p role="status">{pendingLabel}</p> : children}
				</div>
				<div className="flex flex-wrap justify-end gap-2">
					<Button type="button" disabled={pending} onClick={cancel}>
						{cancelLabel}
					</Button>
					<Button
						type="button"
						className="confirm-submit"
						disabled={pending || disabled}
						onClick={submit}
					>
						{pending && <LoaderCircle size={16} strokeWidth={1.75} className="animate-spin" />}
						{pending ? pendingLabel : confirmLabel}
					</Button>
				</div>
			</div>
		</dialog>
	);
}
