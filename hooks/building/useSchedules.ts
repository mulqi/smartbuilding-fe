"use client";

import { useMemo, useState } from "react";
import {
	ALL_FLOORS,
	TRANSLATIONS,
	getDeviceName,
	getZoneName,
	getScheduleName,
	scheduleTimezone,
} from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { ScheduleRule } from "@/types";
import { useDebouncedValue } from "../common";

type Action =
	| { kind: "edit"; rule: ScheduleRule | null }
	| { kind: "delete" | "toggle"; rule: ScheduleRule };

export function useSchedules() {
	const locale = useUiStore((s) => s.locale);
	const t = TRANSLATIONS[locale];
	const ready = useBuildingStore((s) => s.dashboardReady);
	const building = useBuildingStore((s) => s.building);
	const schedules = useBuildingStore((s) => s.schedules);
	const devices = useBuildingStore((s) => s.devices);
	const floor = useBuildingStore((s) => s.selectedFloor);
	const setFloor = useBuildingStore((s) => s.setSelectedFloor);
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState("all");
	const [action, setAction] = useState<Action | null>(null);
	const search = useDebouncedValue(query.trim().toLowerCase());
	const floors = [...new Set([...(building?.floors ?? []), ...devices.map((d) => d.floor)])];
	const rows = useMemo(() => {
		const byId = new Map(devices.map((d) => [d.id, d]));
		return schedules.map((rule) => {
			const device = byId.get(rule.targetId);
			const targets = rule.backendEntries?.length
				? rule.backendEntries.map((e) => byId.get(e.deviceId))
				: rule.targetType === "DEVICE"
					? [device]
					: devices.filter((d) => d.category === "lighting" && d.zone === rule.targetId);
			const levels = [...new Set(targets.flatMap((d) => (d ? [d.floor] : [])))];
			const label =
				rule.targetType === "ZONE"
					? getZoneName(rule.targetId, t)
					: getDeviceName(rule.targetId, device?.name ?? rule.targetLabel, t);
			return {
				rule,
				levels,
				target: [levels.join(", "), label].filter(Boolean).join(" · "),
				name: getScheduleName(rule, t),
			};
		});
	}, [devices, schedules, t]);
	const results = useMemo(
		() =>
			rows.filter(
				({ rule, name, levels }) =>
					(floor === ALL_FLOORS || levels.includes(floor)) &&
					(status === "all" || status === (rule.enabled ? "enabled" : "disabled")) &&
					name.toLowerCase().includes(search),
			),
		[rows, floor, status, search],
	);
	const active = schedules.filter((s) => s.enabled).length;
	const close = () => setAction(null);
	async function save(draft: Omit<ScheduleRule, "id">) {
		if (action?.kind !== "edit") return false;
		const store = useBuildingStore.getState();
		const saved = action.rule
			? await store.updateSchedule({ ...draft, id: action.rule.id })
			: await store.addSchedule(draft);
		if (saved) close();
		return saved;
	}
	async function confirm() {
		if (!action || action.kind === "edit") return;
		const store = useBuildingStore.getState();
		if (action.kind === "delete") await store.deleteSchedule(action.rule.id);
		else await store.toggleSchedule(action.rule.id, !action.rule.enabled);
	}
	return {
		ready,
		t: t.schedules,
		eyebrow: [t.ringkasan.operations, building?.code].filter(Boolean).join(" / "),
		zone: scheduleTimezone(building?.timezone),
		devices,
		active,
		total: schedules.length,
		results,
		filters: { query, setQuery, status, setStatus, floors, floor, setFloor },
		selected: rows.find((row) => row.rule.id === action?.rule?.id),
		action,
		setAction,
		close,
		save,
		confirm,
	};
}
export type SchedulesModel = ReturnType<typeof useSchedules>;
