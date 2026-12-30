import type { ButtonHTMLAttributes, MouseEvent } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { Button as SdkButton } from "@ui-sdk/react/button";
import { cn } from "../../lib/utils/cn";
import {
  BUTTON_BASE,
  BUTTON_FULL_WIDTH,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  type ButtonSize,
  type ButtonVariant,
} from "./presets";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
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
  onClick,
  ...props
}: ButtonProps) {
  return (
    <SdkButton
      {...props}
      type={type}
      disabled={disabled || loading}
      onClick={onClick as never}
      className={cn(
        BUTTON_BASE,
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        fullWidth && BUTTON_FULL_WIDTH,
        className,
      )}
    >
      {loading ? (
        <ArrowPathIcon className="size-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : null}
      {children}
    </SdkButton>
  );
}
