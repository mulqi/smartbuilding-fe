import type { InputHTMLAttributes, Ref } from "react";

export interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  id: string;
  inputRef?: Ref<HTMLInputElement>;
}
