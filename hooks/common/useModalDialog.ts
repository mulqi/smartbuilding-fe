"use client";
import { useLayoutEffect, useRef } from "react";

export function useModalDialog(open = true) {
	const ref = useRef<HTMLDialogElement>(null);
	useLayoutEffect(() => {
		const dialog = ref.current;
		if (!open || !dialog) return;
		dialog.showModal();
		return () => dialog.close();
	}, [open]);
	return ref;
}
