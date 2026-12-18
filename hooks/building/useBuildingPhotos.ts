"use client";

import { useEffect, useState } from "react";
import type { BuildingPhotos } from "@/lib";
import { getBuildingPhotos } from "@/services/api/buildings";
import { USE_MOCK } from "@/services/http";
import { useAuthStore, useBuildingStore } from "@/store";

const empty: BuildingPhotos = {};

export function useBuildingPhotos(id?: string, cover = false) {
	const version = useBuildingStore((s) => s.buildings.find((b) => b.id === id)?.updatedAt);
	const account = useAuthStore((s) => s.adminUser?.id);
	const key = id && !USE_MOCK ? JSON.stringify([account, id, version, cover]) : "";
	const [result, setResult] = useState<{ key: string; photos: BuildingPhotos; failed: boolean }>();
	useEffect(() => {
		if (!id || !key) return;
		const controller = new AbortController();
		const urls: string[] = [];
		void getBuildingPhotos(id, cover, controller.signal).then(
			(files) => {
				if (controller.signal.aborted) return;
				const photos = Object.fromEntries(Object.entries(files).map(([floor, blob]) => {
					const url = URL.createObjectURL(blob);
					urls.push(url);
					return [floor, url];
				}));
				setResult({ key, photos, failed: false });
			},
			() => {
				if (!controller.signal.aborted) setResult({ key, photos: empty, failed: true });
			},
		);
		return () => {
			controller.abort();
			urls.forEach((url) => URL.revokeObjectURL(url));
		};
	}, [id, key, cover]);
	const current = result?.key === key ? result : undefined;
	return { photos: current?.photos ?? empty, loading: !!key && !current, failed: !!current?.failed };
}
