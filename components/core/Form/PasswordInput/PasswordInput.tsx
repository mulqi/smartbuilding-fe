"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { PasswordInputProps } from "./PasswordInput.interface";

export function PasswordInput({
  label,
  id,
  className,
  inputRef,
  ...inputProps
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].passwordInput;

  return (
    <label
      htmlFor={id}
      className="block space-y-2 text-xs font-medium text-text-secondary"
    >
      {label}
      <span className="relative block">
        <input
          {...inputProps}
          ref={inputRef}
          id={id}
          type={showPassword ? "text" : "password"}
          className={`h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 pr-10 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-active disabled:opacity-60 ${className ?? ""}`}
        />
        <button
          type="button"
          aria-label={showPassword ? t.hide : t.show}
          aria-pressed={showPassword}
          onClick={() => setShowPassword((current) => !current)}
          className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-md text-text-muted transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-border-active"
        >
          {showPassword ? (
            <EyeOff size={16} strokeWidth={1.75} />
          ) : (
            <Eye size={16} strokeWidth={1.75} />
          )}
        </button>
      </span>
    </label>
  );
}
