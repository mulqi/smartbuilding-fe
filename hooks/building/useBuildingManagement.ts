"use client";

import type { BuildingPhotos } from "@/lib";
import { saveBuildingPhotos } from "./useBuildingPhotos";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ALL_FLOORS, buildingPermissions, TRANSLATIONS } from "@/lib";
import { createBuilding, deleteBuilding, updateBuilding } from "@/services/api/buildings";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { BuildingInput, BuildingRecord } from "@/types";

type BuildingAction =
	| { type: "edit"; building: BuildingRecord | null }
	| { type: "floors"; building: BuildingRecord }
	| { type: "delete"; building: BuildingRecord };

export function useBuildingManagement() {
	const router = useRouter();
	const hydrated = useAuthStore((s) => s.hasHydrated);
	const account = useAuthStore((s) => s.adminUser);
	const ready = useBuildingStore((s) => s.dashboardReady);
	const available = useBuildingStore((s) => s.buildings);
	const active = useBuildingStore((s) => s.building);
	const activeId = useBuildingStore((s) => s.buildingId);
	const { allBuildings, manageFloors } = buildingPermissions(account, activeId);
	const buildings = allBuildings ? available : manageFloors && active?.id === activeId ? [active] : [];
	const canEditFloors = (id: string) => manageFloors && buildings.some((item) => item.id === id);
	const locale = useUiStore((s) => s.locale);
	const t = TRANSLATIONS[locale].buildingsPage;
	const [action, setAction] = useState<BuildingAction | null>(null);
	const [opening, setOpening] = useState<string | null>(null);
	useEffect(() => {
		if (hydrated && ready && !manageFloors) router.replace("/overview");
	}, [hydrated, ready, manageFloors, router]);

	async function openBuilding(id: string) {
		if (opening || !canEditFloors(id)) return;
		setOpening(id);
		const store = useBuildingStore.getState();
		try {
			if (id !== store.buildingId) await store.setActiveBuilding(id);
			const current = useBuildingStore.getState();
			if (current.buildingId !== id) return;
			current.setSelectedFloor(ALL_FLOORS);
			router.push("/overview");
		} finally {
			setOpening(null);
		}
	}

	async function save(input: BuildingInput, photos: BuildingPhotos) {
		if (!action || action.type === "delete") throw new Error(t.error);
		const existing = action.building;
		const floorsOnly = action.type === "floors";
		if (floorsOnly ? !canEditFloors(action.building.id) : !allBuildings) {
			throw new Error(t.error);
		}
		if (existing) {
			const latest = buildings.find((item) => item.id === existing.id);
			if (!latest || latest.floors.length !== existing.floors.length ||
				latest.floors.some((floor, index) => floor !== existing.floors[index])) {
				throw new Error(t.floorsChanged);
			}
		}
		const saved = existing
			? await updateBuilding(existing.id, floorsOnly ? { floors: input.floors } : input)
			: await createBuilding(input);
		const store = useBuildingStore.getState();
		store.setAvailableBuildings(
			store.buildings.some((item) => item.id === saved.id)
				? store.buildings.map((item) =>
						item.id === saved.id ? { ...item, ...saved } : item,
					)
				: [...store.buildings, saved],
		);
		if (
			existing?.id === store.buildingId &&
			store.selectedFloor !== ALL_FLOORS &&
			!saved.floors.includes(store.selectedFloor)
		)
			store.setSelectedFloor(ALL_FLOORS);
		try {
			saveBuildingPhotos(
				saved.id,
				Object.fromEntries(
					Object.entries(photos).filter(([floor]) => !floor || saved.floors.includes(floor)),
				),
			);
		} catch {
			toast.error(TRANSLATIONS[locale].buildingPhotos.storageError);
			return;
		}
		toast.success(floorsOnly ? t.floorsSaved : t.saved);
	}

	async function remove() {
		if (!allBuildings || action?.type !== "delete") return;
		const { id } = action.building;
		try {
			await deleteBuilding(id);
			const store = useBuildingStore.getState();
			store.setAvailableBuildings(store.buildings.filter((item) => item.id !== id));
			try {
				saveBuildingPhotos(id, {});
			} catch {
				/* Browser storage can be disabled. */
			}
			toast.success(t.deleted);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : t.error);
		}
	}

	return {
		ready: hydrated && ready && manageFloors,
		allBuildings,
		buildings,
		activeId,
		t,
		action: action?.type === "floors"
			? (canEditFloors(action.building.id) ? action : null)
			: (allBuildings ? action : null),
		editFloors: (building: BuildingRecord) => setAction({ type: "floors", building }),
		opening,
		openBuilding,
		save,
		remove,
		edit: (building: BuildingRecord | null) => setAction({ type: "edit", building }),
		requestDelete: (building: BuildingRecord) => setAction({ type: "delete", building }),
		close: () => setAction(null),
	};
}
export type BuildingManagement = ReturnType<typeof useBuildingManagement>;
