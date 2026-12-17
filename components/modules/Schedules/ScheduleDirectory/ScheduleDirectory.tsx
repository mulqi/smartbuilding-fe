import { Check, Clock3, Pause, Play, Trash2 } from "lucide-react";
import { ConfirmDialog, FloorStatusFilters, PanelCard } from "@/components/core";
import { interpolate } from "@/lib";

import { ScheduleCard } from "../ScheduleCard";
import { ScheduleDialog } from "../ScheduleDialog";
import type { ScheduleDirectoryProps } from "./ScheduleDirectory.interface";

export function ScheduleDirectory({ model: m }: ScheduleDirectoryProps) {
	const { t, total, active, action, setAction } = m;

	const deleting = action?.kind === "delete";
	const label = deleting ? t.deleteAction : action?.rule?.enabled ? t.pause : t.resume;
	return (
		<>
			<dl className="grid grid-cols-3 gap-2 lg:gap-3">
				{(
					[
						[Clock3, total, t.total],
						[Check, active, t.activeSchedule],
						[Pause, total - active, t.disabled],
					] as const
				).map(([Icon, count, title]) => (
					<div
						key={title}
						className="flex flex-col gap-1 rounded-xl border border-border-subtle bg-bg-surface p-2 sm:grid sm:grid-cols-[auto_1fr] sm:items-center sm:gap-x-3 sm:p-3"
					>
						<dt className="contents">
							<span
								className={`row-span-2 w-fit rounded-lg p-2 ${Icon === Pause ? "overview-warning bg-signal-amber/10" : "status-online"}`}
							>
								<Icon size={18} strokeWidth={1.75} />
							</span>
							<span className="order-last text-xs font-medium text-text-secondary">
								{title}
							</span>
						</dt>
						<dd className="font-telemetry text-xl font-bold leading-tight">{count}</dd>
					</div>
				))}
			</dl>
			<FloorStatusFilters
				{...m.filters}
				search={t.search}
				statuses={[
					{ value: "enabled", label: t.enabled },
					{ value: "disabled", label: t.disabled },
				]}
			/>
			<section aria-label={t.list}>
				<h2 className="text-lg font-bold tracking-tight">{t.list}</h2>
				<p className="mb-3 text-sm text-text-secondary">
					{interpolate(t.zoneTime, { zone: m.zone })}
				</p>
				<div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
					{m.results.map(({ rule, target, name }) => (
						<ScheduleCard
							key={rule.id}
							schedule={rule}
							target={target}
							name={name}
							onAction={(kind) => setAction({ kind, rule })}
						/>
					))}
					{!m.results.length && (
						<PanelCard
							role="status"
							className="col-span-full py-10 text-center text-sm text-text-secondary"
						>
							{total ? t.noMatches : t.empty}
						</PanelCard>
					)}
				</div>
			</section>
			<aside className="status-online flex items-start gap-2 rounded-xl border border-signal-emerald/30 p-3 text-sm">
				<Clock3 className="mt-0.5 shrink-0" size={16} strokeWidth={1.75} />
				{t.note}
			</aside>
			{action?.kind === "edit" ? (
				<ScheduleDialog
					schedule={action.rule}
					devices={m.devices}
					onSave={m.save}
					onClose={m.close}
				/>
			) : (
				action && (
					<ConfirmDialog
						title={label + "?"}
						icon={deleting ? Trash2 : action.rule.enabled ? Pause : Play}
						danger={deleting}
						confirmLabel={label}
						pendingLabel={t.pending}
						cancelLabel={t.cancel}
						onConfirm={m.confirm}
						onClose={m.close}
					>
						<p className="mb-2 font-semibold text-text-primary">
							{m.selected?.name ?? action.rule.name} · {action.rule.onTime} –{" "}
							{action.rule.offTime}
						</p>
						<p className="mb-2">{m.selected?.target ?? action.rule.targetLabel}</p>
						<p>{deleting ? t.remove : t.note}</p>
					</ConfirmDialog>
				)
			)}
		</>
	);
}
