import type { HTMLAttributes } from "react";

export interface PanelCardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "sm" | "md" | "lg";
}
