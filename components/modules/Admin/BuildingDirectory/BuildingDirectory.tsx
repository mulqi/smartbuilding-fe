"use client";

import { useBuildingPhotos } from "@/hooks";
import { Trash2 } from "lucide-react";
import { BuildingPhoto, Button, ConfirmDialog } from "@/components/core";
import { BuildingDialog } from "../BuildingDialog";
import type { BuildingDirectoryProps } from "./BuildingDirectory.interface";

function BuildingThumbnail({ id }: { id: string }) {
	const photos = useBuildingPhotos(id);
	return (
		<BuildingPhoto photo={photos[""]} className="mb-1 w-24" />
	);
}

export function BuildingDirectory({ model }: BuildingDirectoryProps) {
	const { buildings, action, t, opening, activeId } = model;
	return (
		<section className="min-w-0 space-y-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h2 className="text-xl font-semibold tracking-tight">{t.registered}</h2>
				<span className="status-online rounded-md px-2 py-1 text-xs font-semibold">
					{model.allBuildings ? t.restricted : t.assigned}
				</span>
			</div>
			<div className="overflow-hidden rounded-xl border border-border-subtle bg-bg-surface">
				<table className="admin-table" aria-label={t.registered}>
					<thead>
						<tr>
							{[t.code, t.name, t.address, t.timezone, t.actions].map((label) => (
								<th key={label} scope="col">
									{label}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{buildings.map((building) => (
							<tr
								key={building.id}
								className={activeId === building.id ? "bg-bg-primary" : undefined}
							>
								<th scope="row">
									<BuildingThumbnail id={building.id} />
									<span className="font-telemetry">{building.code}</span>
								</th>
								<td data-label={t.name}>
									<div>
										<p className="font-semibold text-text-primary">{building.name}</p>
										<p className="mt-1 text-xs text-text-muted">
											{building.floors.length ? building.floors.join(" · ") : t.noFloors}
										</p>
									</div>
								</td>
								<td data-label={t.address}>{building.address || t.noAddress}</td>
								<td data-label={t.timezone}>{building.timezone}</td>
								<td>
									<div className="flex flex-wrap gap-2">
										<Button
											size="sm"
											disabled={!!opening}
											aria-label={t.open + " " + building.code}
											onClick={() => void model.openBuilding(building.id)}
										>
											{opening === building.id ? t.opening : t.open}
										</Button>
										<Button
											size="sm"
											disabled={!!opening}
											aria-label={t.manageFloors + " " + building.code}
											onClick={() => model.editFloors(building)}
										>
											{t.manageFloors}
										</Button>
										{model.allBuildings && (
											<>
												<Button
													size="sm"
													disabled={!!opening}
													aria-label={t.edit + " " + building.code}
													onClick={() => model.edit(building)}
												>
													{t.edit}
												</Button>
												<Button
													size="sm"
													disabled={!!opening}
													variant="danger"
													aria-label={t.delete + " " + building.code}
													onClick={() => model.requestDelete(building)}
												>
													{t.delete}
												</Button>
											</>
										)}
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
				{!buildings.length && (
					<p className="p-8 text-center text-sm text-text-secondary">{t.empty}</p>
				)}
			</div>
			{(action?.type === "edit" || action?.type === "floors") && (
				<BuildingDialog
					key={action.building?.id ?? "new"}
					open
					floorsOnly={action.type === "floors"}
					building={action.building}
					onClose={model.close}
					onSave={model.save}
				/>
			)}
			{action?.type === "delete" && (
				<ConfirmDialog
					title={t.confirmDelete}
					icon={Trash2}
					danger
					confirmLabel={t.delete}
					cancelLabel={t.cancel}
					pendingLabel={t.deleting}
					onConfirm={model.remove}
					onClose={model.close}
				>
					<p className="font-semibold text-text-primary">
						{action.building.code} · {action.building.name}
					</p>
					<p className="mt-2">{t.deleteWarning}</p>
				</ConfirmDialog>
			)}
		</section>
	);
}
