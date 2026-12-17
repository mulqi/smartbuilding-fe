import { Clock3, Pencil, Trash2 } from "lucide-react";
import { Button, PanelCard, StatusBadge, TactileSwitch } from "@/components/core";
import { SCHEDULE_DAYS, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { ScheduleCardProps } from "./ScheduleCard.interface";

export function ScheduleCard({ schedule: s, target, name, onAction }: ScheduleCardProps) {
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale].schedules;
	return (
		<PanelCard className="flex min-w-0 flex-col gap-3 rounded-xl p-3 sm:p-4">
			<div className="flex items-center justify-between">
				<span className="status-online rounded-lg p-2">
					<Clock3 size={16} strokeWidth={1.75} />
				</span>
				<StatusBadge
					className="text-xs tracking-normal"
					status={s.enabled ? "online" : "soon"}
					label={s.enabled ? t.enabled : t.disabled}
				/>
			</div>
			<div className="flex-1 [overflow-wrap:anywhere]">
				<h3 className="font-bold tracking-tight">{name}</h3>
				<p className="mt-1 text-sm text-text-secondary">{target}</p>
			</div>
			<dl className="grid grid-cols-2 rounded-lg border border-border-subtle bg-bg-primary p-2.5">
				{[
					[t.on, s.onTime],
					[t.off, s.offTime],
				].map(([label, value]) => (
					<div key={label}>
						<dt className="text-xs font-semibold tracking-wider text-text-muted">{label}</dt>
						<dd className="font-telemetry text-lg font-bold">
							<time dateTime={value}>{locale === "id" ? value.replace(":", ".") : value}</time>
						</dd>
					</div>
				))}
			</dl>
			<div role="group" aria-label={t.daysOfWeek} className="flex flex-wrap gap-1">
				{SCHEDULE_DAYS.map((day) => (
					<span
						key={day}
						className={`rounded-md px-1.5 py-1 text-xs font-semibold ${s.days.includes(day) ? "status-online" : "bg-bg-elevated text-text-muted"}`}
					>
						{t.days[day]}
						<span className="sr-only"> {s.days.includes(day) ? t.enabled : t.off}</span>
					</span>
				))}
			</div>
			<div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
				<Button size="sm" onClick={() => onAction("edit")}>
					<Pencil size={16} strokeWidth={1.75} />
					{t.editAction}
				</Button>
				<Button
					className="ml-auto px-2 text-overview-danger"
					variant="ghost"
					size="sm"
					aria-label={t.deleteAction + " " + name}
					onClick={() => onAction("delete")}
				>
					<Trash2 size={16} strokeWidth={1.75} />
				</Button>
				<TactileSwitch
					checked={s.enabled}
					label={(s.enabled ? t.pause : t.resume) + " " + name}
					onCheckedChange={() => onAction("toggle")}
				/>
			</div>
		</PanelCard>
	);
}
