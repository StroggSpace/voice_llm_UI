import type { ButtonHTMLAttributes } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/utils/cn";
import {
  BUTTON_BASE,
  BUTTON_FULL_WIDTH,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  type ButtonSize,
  type ButtonVariant,
} from "./presets";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
}

/** Кнопка приложения: варианты, размеры и загрузка на пресетах UI-кита. */
export function Button({
  variant = "secondary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        BUTTON_BASE,
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        fullWidth && BUTTON_FULL_WIDTH,
        className,
      )}
    >
      {loading ? (
        <ArrowPathIcon className="size-icon-sm shrink-0 animate-spin" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}
