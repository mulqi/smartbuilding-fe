"use client";

import { useState } from "react";
import { Cpu, Pencil, Plus, Radio, Trash2 } from "lucide-react";
import {
	AddDeviceModal,
	Button,
	DashboardSkeleton,
	DeleteDeviceModal,
	PageHeader,
	PanelCard,
	StatusBadge,
} from "@/components";
import {
	FLOORS,
	getDeviceName,
	getFloorLabel,
	getZoneName,
	TRANSLATIONS,
} from "@/lib";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { BuildingDevice } from "@/types";

export default function NodesPage() {
	const dashboardReady = useBuildingStore((state) => state.dashboardReady);
	const nodes = useBuildingStore((state) => state.devices);
	const removeDevice = useBuildingStore((state) => state.removeDevice);
	const locale = useUiStore((state) => state.locale);
	const role = useAuthStore((state) => state.adminUser?.role);
	const t = TRANSLATIONS[locale];
	const [deviceToRemove, setDeviceToRemove] =
		useState<BuildingDevice | null>(null);
	const [addDeviceOpen, setAddDeviceOpen] = useState(false);
	const [deviceToEdit, setDeviceToEdit] =
		useState<BuildingDevice | null>(null);
	if (!dashboardReady) return <DashboardSkeleton />;

	return (
		<>
			<PageHeader
				title={t.nodesPage.title}
				subtitle={t.nodesPage.subtitle}
				action={role !== "OPERATOR" ? (
					<Button
						type="button"
						variant="primary"
						onClick={() => {
							setDeviceToEdit(null);
							setAddDeviceOpen(true);
						}}
						className="shrink-0"
					>
						<Plus size={16} className="h-4 w-4" strokeWidth={1.75} />
						{t.addDevice.addButton}
					</Button>
				) : undefined}
			/>
			<PanelCard padding="sm" className="overflow-x-auto">
				<table className="w-full min-w-175 text-left">
					<thead>
						<tr className="border-b border-border-subtle text-[10px] font-semibold uppercase tracking-widest text-text-muted">
							<th className="px-3 py-3">{t.nodesPage.node}</th>
							<th className="px-3 py-3">{t.nodesPage.assignment}</th>
							<th className="px-3 py-3">{t.nodesPage.system}</th>
							<th className="px-3 py-3">{t.nodesPage.status}</th>
							<th className="px-3 py-3">{t.nodesPage.lastHeartbeat}</th>
							<th className="px-3 py-3 text-right">{t.deleteDevice.actions}</th>
						</tr>
					</thead>
					<tbody>
						{nodes.map((node) => (
							<tr
								key={node.id}
								className="border-b border-border-subtle/70 last:border-0"
							>
								<td className="px-3 py-4">
									<div className="flex items-center gap-2.5">
										<Cpu
											size={15}
											className="text-text-secondary"
											strokeWidth={1.75}
										/>
										<span className="font-telemetry text-xs text-text-primary">
											{node.nodeCode}
										</span>
									</div>
								</td>
								<td className="px-3 py-4 text-xs text-text-secondary">
									{getFloorLabel(FLOORS[node.floor] ?? FLOORS[0], t)} /{" "}
									{getZoneName(node.zone, t)}
								</td>
								<td className="px-3 py-4 text-xs text-text-secondary">
									{t.categories[node.category]}
								</td>
								<td className="px-3 py-4">
									<StatusBadge
										status={node.isOnline ? "online" : "offline"}
										label={node.isOnline ? t.devices.online : t.devices.offline}
									/>
								</td>
								<td className="px-3 py-4">
									<span className="flex items-center gap-2 font-telemetry text-[11px] text-text-muted">
										<Radio size={13} strokeWidth={1.75} />
										{node.lastHeartbeat === "Not connected"
											? t.nodesPage.notConnected
											: new Date(node.lastHeartbeat).toLocaleTimeString(
													locale === "id" ? "id-ID" : "en-GB",
													{
														hour: "2-digit",
														minute: "2-digit",
														second: "2-digit",
													},
												)}
									</span>
								</td>
								<td className="px-3 py-4 text-right">
									<div className="flex items-center justify-end gap-1">
										{role !== "OPERATOR" && <button
											type="button"
											aria-label={`${t.addDevice.editButton}: ${getDeviceName(node.id, node.name, t)}`}
											title={t.addDevice.editButton}
											onClick={() => setDeviceToEdit(node)}
											className="rounded p-1 text-text-muted transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-border-active"
										>
											<Pencil
												size={16}
												className="h-4 w-4"
												strokeWidth={1.75}
												aria-hidden="true"
											/>
										</button>}
										{role !== "OPERATOR" && <button
											type="button"
											aria-label={`${t.deleteDevice.removeFor}: ${getDeviceName(node.id, node.name, t)}`}
											title={t.deleteDevice.title}
											onClick={() => setDeviceToRemove(node)}
											className="rounded p-1 text-text-muted transition-colors hover:text-red-400 focus-visible:outline-2 focus-visible:outline-border-active"
										>
											<Trash2
												size={16}
												className="h-4 w-4"
												strokeWidth={1.75}
												aria-hidden="true"
											/>
										</button>}
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</PanelCard>
			<DeleteDeviceModal
				device={deviceToRemove}
				open={deviceToRemove !== null}
				onClose={() => setDeviceToRemove(null)}
				onConfirm={(deviceId) => {
					removeDevice(deviceId);
					setDeviceToRemove(null);
				}}
			/>
			<AddDeviceModal
				device={deviceToEdit ?? undefined}
				open={addDeviceOpen || deviceToEdit !== null}
				onClose={() => {
					setAddDeviceOpen(false);
					setDeviceToEdit(null);
				}}
			/>
		</>
	);
}
