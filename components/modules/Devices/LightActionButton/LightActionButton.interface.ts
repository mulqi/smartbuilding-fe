import type { ButtonProps } from "@/components/core";
import type { BuildingDevice } from "@/types";

export interface LightActionButtonProps extends Pick<
	ButtonProps,
	"children" | "className" | "title" | "aria-label"
> {
	devices: BuildingDevice[];
	scope: string;
	action: "on" | "off" | "emergency";
}
