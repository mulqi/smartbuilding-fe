export interface SelectOption {
	value: string;
	label: string;
	disabled?: boolean;
}

export interface SelectProps {
	options: SelectOption[];
	value: string;
	onChange: (value: string) => void;
	"aria-label"?: string;
	title?: string;
	disabled?: boolean;
	placeholder?: string;
	className?: string;
}
