"use client";

import { useState } from "react";
import Image from "next/image";
import { Building2 } from "lucide-react";
import { cn, defaultBuildingPhoto } from "@/lib";
import type { BuildingPhotoProps } from "./BuildingPhoto.interface";

function PhotoContent({
	photo,
	fallback,
	alt,
}: {
	photo?: string;
	fallback: string;
	alt: string;
}) {
	const [source, setSource] = useState<string | null>(photo || fallback);
	if (!source)
		return (
			<Building2
				size={24}
				aria-hidden={!alt}
				role={alt ? "img" : undefined}
				aria-label={alt || undefined}
				className="text-text-muted"
			/>
		);
	return (
		<Image
			src={source}
			alt={alt}
			width={320}
			height={146}
			className="absolute inset-0 h-full w-full object-cover object-center"
			onError={() => setSource(source === fallback ? null : fallback)}
		/>
	);
}

export function BuildingPhoto({
	buildingId,
	floor,
	photo,
	alt = "",
	className,
}: BuildingPhotoProps) {
	const fallback = defaultBuildingPhoto(buildingId, floor);
	return (
		<span
			className={cn(
				"relative grid aspect-[160/73] w-full place-items-center overflow-hidden rounded-md bg-bg-elevated",
				className,
			)}
		>
			<PhotoContent
				key={fallback + (photo ?? "")}
				photo={photo}
				fallback={fallback}
				alt={alt}
			/>
		</span>
	);
}
