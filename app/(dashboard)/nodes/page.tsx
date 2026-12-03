"use client";

import { useEffect, useState } from "react";
import { Cpu, Pencil, Plus, Radio, Trash2 } from "lucide-react";
import { toast } from "sonner";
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
	getDeviceName,
	getZoneName,
	TRANSLATIONS,
} from "@/lib";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { BuildingDevice } from "@/types";

export default function NodesPage() {
	const dashboardReady = useBuildingStore((state) => state.dashboardReady);
	const nodes = useBuildingStore((state) => state.devices);
	const controllerNodes = useBuildingStore((state) => state.controllerNodes);
	const buildingId = useBuildingStore((state) => state.buildingId);
	const building = useBuildingStore((state) => state.building);
	const refreshActiveBuildingStatus = useBuildingStore(
		(state) => state.refreshActiveBuildingStatus,
	);
	const removeControllerNode = useBuildingStore(
		(state) => state.removeControllerNode,
	);
	const removeDevice = useBuildingStore((state) => state.removeDevice);
	const locale = useUiStore((state) => state.locale);
	const role = useAuthStore((state) => state.adminUser?.role);
	const t = TRANSLATIONS[locale];
	const [deviceToRemove, setDeviceToRemove] =
		useState<BuildingDevice | null>(null);
	const [addDeviceOpen, setAddDeviceOpen] = useState(false);
	const [deviceToEdit, setDeviceToEdit] =
		useState<BuildingDevice | null>(null);
	const [deletingModuleId, setDeletingModuleId] = useState<string | null>(null);
	const modules = controllerNodes.filter(
		(module) => module.buildingId === buildingId,
	);

	useEffect(() => {
		if (!buildingId) return;

		let refreshInFlight = false;
		const refreshStatus = () => {
			if (
				document.visibilityState === "hidden" ||
				refreshInFlight
			) {
				return;
			}
			refreshInFlight = true;
			void refreshActiveBuildingStatus()
				.catch((error: unknown) => {
					console.error("Background node status refresh failed.", error);
				})
				.finally(() => {
					refreshInFlight = false;
				});
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === "visible") refreshStatus();
		};

		refreshStatus();
		const intervalId = window.setInterval(refreshStatus, 5000);
		document.addEventListener("visibilitychange", onVisibilityChange);
		return () => {
			window.clearInterval(intervalId);
			document.removeEventListener("visibilitychange", onVisibilityChange);
		};
	}, [buildingId, refreshActiveBuildingStatus]);

	const getConnectedDevices = (moduleId: string, hardwareUid: string) =>
		nodes.filter((device) => {
			const controllerId = device.controllerId ?? device.nodeCode;
			return (
				controllerId === hardwareUid ||
				controllerId === moduleId ||
				device.nodeCode === moduleId
			);
		});

	const handleDeleteModule = async (
		moduleId: string,
		hardwareUid: string,
	) => {
		const controllerNode = modules.find((item) => item.id === moduleId);
		if (!controllerNode || role === "OPERATOR") return;
		const connectedDevices = getConnectedDevices(
			controllerNode.id,
			controllerNode.hardwareUid,
		);
		if (
			connectedDevices.length > 0 ||
			!window.confirm(`Remove unused module ${hardwareUid}?`)
		) {
			return;
		}

		setDeletingModuleId(moduleId);
		try {
			await removeControllerNode(moduleId);
			toast.success("Technician module removed.");
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Technician module could not be removed.",
			);
		} finally {
			setDeletingModuleId(null);
		}
	};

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
									{node.floor} /{" "}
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
			<section aria-labelledby="technician-modules-title" className="space-y-3">
				<div className="flex items-center justify-between gap-3">
					<div>
						<h2
							id="technician-modules-title"
							className="text-sm font-medium uppercase tracking-wider text-text-secondary"
						>
							Technician Modules
						</h2>
						<p className="mt-1 text-xs text-text-muted">
							Active building:{" "}
							<span className="font-telemetry">
								{building?.code ?? buildingId ?? "—"}
							</span>
						</p>
					</div>
					<span className="font-telemetry text-[10px] text-text-muted">
						{String(modules.length).padStart(2, "0")}
					</span>
				</div>
				<PanelCard padding="sm">
					{modules.length ? (
						<ul className="divide-y divide-border-subtle">
							{modules.map((module) => {
								const usedPorts = getConnectedDevices(
									module.id,
									module.hardwareUid,
								).length;
								const isInUse = usedPorts > 0;
								return (
									<li
										key={module.id}
										className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
									>
										<div className="flex min-w-0 flex-1 items-start gap-3">
											<Cpu
												size={16}
												className="mt-0.5 shrink-0 text-text-secondary"
												strokeWidth={1.75}
											/>
											<div className="min-w-0 space-y-1">
												<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
													<span className="truncate text-sm font-medium text-text-primary">
														{module.name}
													</span>
													<StatusBadge
														status={module.isOnline ? "online" : "offline"}
														label={
															module.isOnline
																? t.devices.online
																: t.devices.offline
														}
													/>
												</div>
												<p className="break-all font-telemetry text-xs text-text-secondary">
													{module.hardwareUid}
												</p>
												<p className="flex flex-wrap gap-x-3 text-[11px] text-text-muted">
													<span>IP {module.ipAddress ?? "—"}</span>
													<span>
														RSSI{" "}
														{module.wifiRssi === null
															? "—"
															: `${module.wifiRssi} dBm`}
													</span>
													<span>{`${usedPorts} / 8 ports used`}</span>
												</p>
											</div>
										</div>
										{role !== "OPERATOR" && (
											<button
												type="button"
												aria-label={`Remove technician module ${module.hardwareUid}`}
												title={
													isInUse
														? "Remove connected devices first"
														: "Remove technician module"
												}
												disabled={isInUse || deletingModuleId === module.id}
												onClick={() =>
													void handleDeleteModule(module.id, module.hardwareUid)
												}
												className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle text-text-muted transition-colors hover:border-signal-crimson/40 hover:text-signal-crimson disabled:cursor-not-allowed disabled:opacity-40"
											>
												<Trash2 size={15} strokeWidth={1.75} />
											</button>
										)}
									</li>
								);
							})}
						</ul>
					) : (
						<p className="py-2 text-sm text-text-muted">
							No technician modules registered for this building.
						</p>
					)}
				</PanelCard>
			</section>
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
