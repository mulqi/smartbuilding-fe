import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export interface ConfirmDialogProps {
	title: string;
	icon: LucideIcon;
	children: ReactNode;
	confirmLabel: string;
	cancelLabel: string;
	pendingLabel: string;
	danger?: boolean;
	disabled?: boolean;
	onClose: () => void;
	onConfirm: () => Promise<void>;
}
