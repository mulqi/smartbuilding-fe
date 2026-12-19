"use client";
import { Lightbulb, Power, RotateCcw } from "lucide-react";
import { Button, ConfirmDialog } from "@/components/core";
import { useLightCommand } from "@/hooks";
import { getDeviceName, interpolate, TRANSLATIONS } from "@/lib";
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
	const { request, changed, retryIds } = command;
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
			{retryIds.length > 0 && (
				<Button
					type="button"
					size="sm"
					variant="ghost"
					className="shrink-0 gap-1 px-1 text-signal-crimson"
					aria-label={`${t.retry} · ${label} (${retryIds.length})`}
					aria-haspopup="dialog"
					onClick={command.openRetry}
				>
					<RotateCcw size={14} aria-hidden="true" />
					<span className={action === "emergency" ? "hidden sm:inline" : undefined}>{t.retry}</span>
					({retryIds.length})
				</Button>
			)}
			{request && (
				<ConfirmDialog
					title={request.retry ? `${t.retry} · ${label}` : action === "emergency" ? t.buildingTitle : label + "?"}
					icon={target ? Lightbulb : Power}
					danger={!target}
					cancelLabel={t.cancel}
					confirmLabel={request.retry ? t.retry : label}
					pendingLabel={t.pending}
					disabled={changed}
					onConfirm={command.execute}
					onClose={command.close}
				>
					<div className="rounded-lg border border-border-subtle bg-bg-primary p-3">
						<p className="font-semibold text-text-primary">{request.scope}</p>
						<p className="mt-1">{interpolate(t.count, { count: request.ids.length })}</p>
						{request.retry && (
							<ul className="mt-2 max-h-40 list-disc overflow-auto pl-4">
								{devices.filter((d) => request.ids.includes(d.id)).map((d) => (
									<li key={d.id}>{getDeviceName(d.id, d.name, TRANSLATIONS[locale])} · {d.floor}</li>
								))}
							</ul>
						)}
					</div>
					<p role="status" className="mt-3">
						{changed ? t.changed : request.retry ? t.retryOnly : action === "emergency" ? t.all : t.filtered}
					</p>
				</ConfirmDialog>
			)}
		</>
	);
}
