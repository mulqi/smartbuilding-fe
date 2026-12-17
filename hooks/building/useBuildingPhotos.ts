"use client";
import { useSyncExternalStore, useMemo } from "react";
import type { BuildingPhotos } from "@/lib";
const eventName = "gardavolt-building-photo";
const key = (id: string) => "gardavolt.photos." + id;
function subscribe(notify: () => void) {
	window.addEventListener("storage", notify);
	window.addEventListener(eventName, notify);
	return () => {
		window.removeEventListener("storage", notify);
		window.removeEventListener(eventName, notify);
	};
}
export function useBuildingPhotos(id?: string) {
	const raw = useSyncExternalStore(
		subscribe,
		() => {
			try {
				return id ? localStorage.getItem(key(id)) : null;
			} catch {
				return null;
			}
		},
		() => null,
	);
	return useMemo((): BuildingPhotos => {
		try {
			return Object.fromEntries(
				Object.entries(JSON.parse(raw ?? "{}")).filter(
					(entry): entry is [string, string] =>
						typeof entry[1] === "string" && entry[1].startsWith("data:image/webp;base64,"),
				),
			);
		} catch {
			return {};
		}
	}, [raw]);
}
export function saveBuildingPhotos(id: string, photos: BuildingPhotos) {
	if (Object.keys(photos).length) localStorage.setItem(key(id), JSON.stringify(photos));
	else localStorage.removeItem(key(id));
	window.dispatchEvent(new Event(eventName));
}
