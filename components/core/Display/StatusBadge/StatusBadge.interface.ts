export type BadgeStatus = "online" | "syncing" | "offline" | "soon";

export interface StatusBadgeProps {
  status: BadgeStatus;
  label?: string;
  className?: string;
}
