"use client";

import { useState } from "react";
import Image from "next/image";
import { Button, Select } from "@/components/core";
import { convertBuildingPhoto, defaultBuildingPhoto, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { BuildingPhotoFieldProps } from "./BuildingPhotoField.interface";

export function BuildingPhotoField({
	id,
	floors,
	photos,
	onChange,
	busy,
	setBusy,
}: BuildingPhotoFieldProps) {
	const [selected, setSelected] = useState("");
	const [error, setError] = useState("");
	const floor = floors.includes(selected) ? selected : "";
	const t = TRANSLATIONS[useUiStore((s) => s.locale)].buildingPhotos;
	const custom = Object.hasOwn(photos, floor) ? photos[floor] : undefined;
	async function upload(file: File) {
		setBusy(true);
		setError("");
		try {
			onChange({ ...photos, [floor]: await convertBuildingPhoto(file, t) });
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : t.invalid);
		} finally {
			setBusy(false);
		}
	}
	return (
		<fieldset className="space-y-2 rounded-lg border border-border-subtle p-3" disabled={busy}>
			<legend className="px-1 text-sm font-semibold">{t.title}</legend>
			<Select
				aria-label={t.target}
				value={floor}
				options={[
					{ value: "", label: t.building },
					...floors.map((value) => ({ value, label: value })),
				]}
				onChange={(v) => {
					setSelected(v);
					setError("");
				}}
			/>
			<Image
				src={custom ?? defaultBuildingPhoto(id, floor)}
				alt={t.preview}
				width={320}
				height={110}
				className="h-24 w-full rounded-md bg-bg-elevated object-contain"
			/>
			<p className="text-xs text-text-secondary">{t.help}</p>
			<label className="block text-xs font-medium">
				{t.choose}
				<input
					type="file"
					accept="image/*"
					className="mt-1 block w-full text-sm"
					onChange={(e) => {
						const file = e.target.files?.[0];
						e.target.value = "";
						if (file) void upload(file);
					}}
				/>
			</label>
			<Button
				type="button"
				size="sm"
				disabled={!custom}
				onClick={() => {
					const next = { ...photos };
					delete next[floor];
					onChange(next);
					setError("");
				}}
			>
				{t.reset}
			</Button>
			{busy && <p role="status">{t.busy}</p>}
			{error && (
				<p role="alert" className="text-sm text-overview-danger">
					{error}
				</p>
			)}
		</fieldset>
	);
}
