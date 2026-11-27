import { cn } from "@/lib";
import type { PanelCardProps } from "./PanelCard.interface";

export function PanelCard({
  padding = "md",
  className,
  ...props
}: PanelCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border-subtle bg-bg-surface",
        { sm: "p-3", md: "p-4", lg: "p-5" }[padding],
        className,
      )}
      {...props}
    />
  );
}
