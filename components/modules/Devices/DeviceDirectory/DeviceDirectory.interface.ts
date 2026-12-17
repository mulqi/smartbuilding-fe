import type { BuildingDevice, ControllerNode } from "@/types";
export type DirectoryAction =
	| { kind: "add" }
	| { kind: "edit" | "remove"; device: BuildingDevice }
	| { kind: "module"; module: ControllerNode };
