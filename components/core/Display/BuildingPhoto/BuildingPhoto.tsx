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
			fill
			sizes="(max-width: 512px) 100vw, 480px"
			className="absolute inset-0 h-full w-full object-cover object-center"
			onError={() => setSource(source === fallback ? null : fallback)}
		/>
	);
}

export function BuildingPhoto({ floor, photo, alt = "", className }: BuildingPhotoProps) {
	const fallback = defaultBuildingPhoto(floor);
	return (
		<span
			className={cn(
				"relative grid aspect-video shrink-0 w-full place-items-center overflow-hidden rounded-md bg-bg-elevated",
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
