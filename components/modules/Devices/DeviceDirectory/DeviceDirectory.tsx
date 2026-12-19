"use client";
import { useState } from "react";
import { Cpu, Plus, Trash2, Wifi, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { useBuildingPermissions, useDeviceDirectory } from "@/hooks";
import {
	Button,
	ConfirmDialog,
	PanelCard,
	FloorStatusFilters,
	StatusBadge,
} from "@/components/core";
import { PageHeader } from "@/components/templates";
import { formatClock, formatDevicePower, TRANSLATIONS } from "@/lib";
import { useUiStore, useBuildingStore } from "@/store";
import { DeviceCommandStatus } from "../DeviceCommandStatus";
import { AddDeviceModal } from "../AddDeviceModal";
import type { DirectoryAction } from "./DeviceDirectory.interface";

export function DeviceDirectory() {
	const m = useDeviceDirectory();
	const locale = useUiStore((s) => s.locale),
		t = TRANSLATIONS[locale],
		labels = t.nodesPage;
	const { manageDevices: canManage, isOperator } = useBuildingPermissions();
	const [action, setAction] = useState<DirectoryAction | null>(null);
	const close = () => setAction(null);
	const offline = m.total - m.online;
	const badge = (online: boolean) => (
		<StatusBadge
			status={online ? "online" : "offline"}
			label={online ? t.devices.online : t.devices.offline}
		/>
	);
	return (
		<>
			<PageHeader
				eyebrow={[t.ringkasan.operations, m.building?.code].filter(Boolean).join(" / ")}
				title={labels.title}
				subtitle={labels.subtitle}
				action={
					canManage && (
						<Button className="admin-primary" onClick={() => setAction({ kind: "add" })}>
							<Plus size={16} />
							{t.addDevice.addButton}
						</Button>
					)
				}
			/>
			{isOperator && <PanelCard padding="sm">{labels.operator}</PanelCard>}
			<div className="grid gap-3 sm:grid-cols-3">
				{(
					[
						[Cpu, labels.total, m.total],
						[Wifi, t.devices.online, m.online],
						[WifiOff, labels.attention, offline],
					] as const
				).map(([Icon, label, count]) => (
					<PanelCard key={label} className="flex items-center gap-3">
						<Icon
							size={18}
							className={Icon === WifiOff ? "overview-warning" : "text-overview-accent"}
						/>
						<div>
							<strong className="font-telemetry text-xl">{count}</strong>
							<p className="text-xs text-text-secondary">{label}</p>
						</div>
					</PanelCard>
				))}
			</div>
			<FloorStatusFilters
				{...m.filters}
				search={labels.search}
				statuses={[
					{ value: "online", label: t.devices.online },
					{ value: "offline", label: t.devices.offline },
				]}
			/>
			<PanelCard className="min-w-0 overflow-x-auto" padding="sm">
				<table aria-label={labels.title} className="admin-table">
					<thead>
						<tr>
							{[
								labels.node,
								labels.assignment,
								labels.system,
								labels.status,
								labels.lastHeartbeat,
								labels.detail,
							].map((label) => (
								<th key={label}>{label}</th>
							))}
						</tr>
					</thead>
					<tbody>
						{m.results.map(({ device, name, area, online, module }) => {
							const time = Math.max(
								...[device.lastHeartbeat, module?.lastSeenAt]
									.map((date) => Date.parse(date ?? ""))
									.filter(Number.isFinite),
							);
							return (
								<tr key={device.id}>
									<th scope="row">{name}</th>
									<td data-label={labels.assignment}>
										{device.floor} · {area}
									</td>
									<td data-label={labels.system}>{t.categories[device.category]}</td>
									<td data-label={labels.status}>
										{badge(online)}
										{device.category === "lighting" && <DeviceCommandStatus device={device} online={online} />}
									</td>
									<td data-label={labels.lastHeartbeat} className="font-telemetry">
										{Number.isFinite(time)
											? formatClock(time, locale, m.building?.timezone)
											: "—"}
									</td>
									<td>
										<details>
											<summary className="cursor-pointer font-semibold text-overview-accent">
												{labels.detail}
											</summary>
											<div className="my-2 grid gap-2 text-left text-xs">
												<span className="break-all">
													{module?.hardwareUid ?? device.nodeCode} · {labels.channel}{" "}
													{device.channel ?? device.relayChannel ?? "—"}
												</span>
												{device.category === "lighting" && (
													<p>
														{labels.reading} ·{" "}
														{formatDevicePower(device, online, locale)}
													</p>
												)}
												{canManage && (
													<>
														<Button
															size="sm"
															onClick={() => setAction({ kind: "edit", device })}
														>
															{t.addDevice.editButton}
														</Button>
														<Button
															size="sm"
															onClick={() => setAction({ kind: "remove", device })}
														>
															{t.deleteDevice.confirm}
														</Button>
													</>
												)}
											</div>
										</details>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
				{!m.results.length && <p className="p-4 text-sm">{labels.empty}</p>}
			</PanelCard>
			{offline > 0 && (
				<aside className="overview-warning rounded-xl border border-border-subtle bg-signal-amber/5 p-3 text-sm">
					{labels.disconnected}
				</aside>
			)}
			<section>
				<h2 className="mb-3 text-lg font-bold">{labels.modules}</h2>
				<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
					{m.modules.map((module) => (
						<PanelCard key={module.id}>
							<div className="flex flex-wrap justify-between gap-2">
								<strong>{module.name}</strong>
								{badge(module.isOnline)}
							</div>
							<p className="my-2 break-all font-telemetry text-xs">{module.hardwareUid}</p>
							<p className="text-sm">
								{module.floor} · {labels.ports} {m.used(module)} / {module.totalPorts ?? "—"}
							</p>
							<p className="mt-1 text-xs text-text-secondary">
								IP {module.ipAddress ?? "—"} · RSSI{" "}
								{module.wifiRssi != null ? module.wifiRssi + " dBm" : "—"}
							</p>
							{canManage && (
								<Button
									size="sm"
									className="mt-2"
									disabled={m.used(module) > 0}
									onClick={() => setAction({ kind: "module", module })}
								>
									{labels.remove}
								</Button>
							)}
						</PanelCard>
					))}
				</div>
				{!m.modules.length && <PanelCard>{labels.noModules}</PanelCard>}
			</section>
			{canManage && (
				<AddDeviceModal
					open={action?.kind === "add" || action?.kind === "edit"}
					device={action?.kind === "edit" ? action.device : undefined}
					onClose={close}
				/>
			)}
			{canManage && (action?.kind === "remove" || action?.kind === "module") && (
				<ConfirmDialog
					title={action.kind === "module" ? labels.remove : t.deleteDevice.title}
					icon={Trash2}
					danger
					cancelLabel={t.deleteDevice.cancel}
					confirmLabel={action.kind === "module" ? labels.remove : t.deleteDevice.confirm}
					pendingLabel={t.schedules.pending}
					disabled={action.kind === "module" && m.used(action.module) > 0}
					onClose={close}
					onConfirm={async () => {
						try {
							if (action.kind === "module")
								await useBuildingStore.getState().removeControllerNode(action.module.id);
							else await useBuildingStore.getState().removeDevice(action.device.id);
						} catch {
							toast.error(t.schedules.failed);
						}
					}}
				>
					<strong>
						{action.kind === "module" ? action.module.hardwareUid : action.device.name}
					</strong>
					{action.kind === "remove" && <p>{t.deleteDevice.advisory}</p>}
				</ConfirmDialog>
			)}
		</>
	);
}
