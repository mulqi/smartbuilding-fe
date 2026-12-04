export interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  hourLabel: string;
  minuteLabel: string;
}
