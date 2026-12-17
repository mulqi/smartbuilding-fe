"use client";
import { Lightbulb, Power } from "lucide-react";
import { Button, ConfirmDialog } from "@/components/core";
import { useLightCommand } from "@/hooks";
import { interpolate, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { LightActionButtonProps } from "./LightActionButton.interface";

export function LightActionButton({
	action,
	scope,
	devices,
	children,
	...props
}: LightActionButtonProps) {
	const locale = useUiStore((s) => s.locale);
	const t = TRANSLATIONS[locale].lightCommand;
	const target = action === "on";
	const command = useLightCommand(devices, target, scope, action === "emergency");
	const { request, changed } = command;
	const label = target ? t.on : t.off;
	return (
		<>
			<Button
				{...props}
				type="button"
				size="sm"
				variant={target ? "secondary" : "danger"}
				aria-haspopup="dialog"
				disabled={!command.available}
				onClick={command.open}
			>
				{children}
			</Button>
			{request && (
				<ConfirmDialog
					title={action === "emergency" ? t.buildingTitle : label + "?"}
					icon={target ? Lightbulb : Power}
					danger={!target}
					cancelLabel={t.cancel}
					confirmLabel={label}
					pendingLabel={t.pending}
					disabled={changed}
					onConfirm={command.execute}
					onClose={command.close}
				>
					<div className="rounded-lg border border-border-subtle bg-bg-primary p-3">
						<p className="font-semibold text-text-primary">{request.scope}</p>
						<p className="mt-1">{interpolate(t.count, { count: request.ids.length })}</p>
					</div>
					<p role="status" className="mt-3">
						{changed ? t.changed : action === "emergency" ? t.all : t.filtered}
					</p>
				</ConfirmDialog>
			)}
		</>
	);
}
