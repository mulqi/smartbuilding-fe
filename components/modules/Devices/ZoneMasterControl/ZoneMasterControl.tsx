import { Layers, Power } from "lucide-react";
import { Button, PanelCard, Select } from "@/components/core";
import { ALL_ZONES, getZoneName, interpolate } from "@/lib";
import type { ZoneMasterControlProps } from "./ZoneMasterControl.interface";

export function ZoneMasterControl({ controls: c }: ZoneMasterControlProps) {
	const { t } = c;
	return (
		<PanelCard className="flex flex-wrap items-center justify-between gap-3 rounded-xl">
			<div className="flex min-w-0 items-center gap-3">
				<Layers size={18} strokeWidth={1.75} className="shrink-0 text-overview-accent" />
				<div className="text-xs text-text-secondary">
					<h2 className="text-sm font-semibold text-text-primary">{t.zones.title}</h2>
					<p>
						{c.area} ·{" "}
						{interpolate(t.ringkasan.lightCount, { on: c.on, count: c.results.length })}
					</p>
					<p className="overview-warning">{t.lightingPage.warning}</p>
				</div>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<Select
					aria-label={t.zones.select}
					value={c.zone}
					onChange={c.setZone}
					className="h-8 max-w-48 text-xs"
					options={[
						{ value: ALL_ZONES, label: t.zones.all },
						...c.zones.map((value) => ({ value, label: getZoneName(value, t) })),
					]}
				/>
				<Button size="sm" disabled={c.busy || !c.off} onClick={() => void c.switchArea(true)}>
					{t.zones.turnAllOn}
				</Button>
				<Button
					variant="danger"
					size="sm"
					disabled={c.busy || !c.on}
					onClick={() => void c.switchArea(false)}
				>
					<Power size={16} strokeWidth={1.75} />
					{t.zones.turnAllOff}
				</Button>
			</div>
		</PanelCard>
	);
}
