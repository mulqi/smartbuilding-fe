export type BuildingPhotos = Record<string, string>;

export function defaultBuildingPhoto(floor = "") {
	const name = floor.trim().toLowerCase();
	if (!name) return "/images/overview/building.webp";
	if (/\b(basement|b\s*-?\s*\d+|bawah tanah)\b/.test(name))
		return "/images/overview/basement.webp";
	if (
		/\b(lobi|lobby|dasar|ground|gf)\b/.test(name) ||
		/^(?:(?:lantai|floor|lt\.?|l)\s*)?0?[01]\b/.test(name)
	)
		return "/images/overview/lobby.webp";
	return "/images/overview/office.webp";
}

export async function convertBuildingPhoto(
	file: File,
	errors: { invalid: string; unsupported: string },
) {
	if (!file.type.startsWith("image/") || !file.size || file.size > 20 * 1024 * 1024)
		throw new Error(errors.invalid);
	const url = URL.createObjectURL(file);
	try {
		const image = new Image();
		image.src = url;
		try {
			await image.decode();
		} catch {
			throw new Error(errors.invalid);
		}
		const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
		canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error(errors.unsupported);
		ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
		const output = canvas.toDataURL("image/webp", 0.78);
		if (!output.startsWith("data:image/webp;base64,")) throw new Error(errors.unsupported);
		return output;
	} finally {
		URL.revokeObjectURL(url);
	}
}
