import type { BuildingPhotos } from "@/lib";
export interface BuildingPhotoFieldProps {
	id: string;
	floors: string[];
	photos: BuildingPhotos;
	onChange: (photos: BuildingPhotos) => void;
	busy: boolean;
	setBusy: (busy: boolean) => void;
}
