"use client";

import { useEffect, useState } from "react";
import type { BuildingPhotos } from "@/lib";
import { getBuildingPhotos } from "@/services/api/buildings";
import { USE_MOCK } from "@/services/http";
import { useBuildingStore } from "@/store";

const empty: BuildingPhotos = {};

export function useBuildingPhotos(id?: string, cover = false) {
	const version = useBuildingStore((s) => s.buildings.find((b) => b.id === id)?.updatedAt);
	const key = id && !USE_MOCK ? JSON.stringify([id, version, cover]) : "";
	const [result, setResult] = useState<{ key: string; photos: BuildingPhotos; failed: boolean }>();
	useEffect(() => {
		if (!id || !key) return;
		let active = true;
		void getBuildingPhotos(id, cover).then(
			(photos) => {
				if (active) setResult({ key, photos, failed: false });
			},
			() => {
				if (active) setResult({ key, photos: empty, failed: true });
			},
		);
		return () => { active = false; };
	}, [id, key, cover]);
	const current = result?.key === key ? result : undefined;
	return { photos: current?.photos ?? empty, loading: !!key && !current, failed: !!current?.failed };
}
