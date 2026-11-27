export interface TactileSwitchProps {
  checked: boolean;
  disabled?: boolean;
  isSyncing?: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}
