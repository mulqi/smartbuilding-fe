import { createElement } from "react";
import type { IconProps } from "./Icon.interface";

export function Icon({
  icon: IconComponent,
  className,
  size = 18,
  strokeWidth = 1.75,
}: IconProps) {
  return createElement(IconComponent, {
    "aria-hidden": true,
    className,
    size,
    strokeWidth,
  });
}
