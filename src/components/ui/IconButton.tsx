import type { ReactNode } from "react";
import { cn } from "../../lib/utils/cn";
import { Button, type ButtonProps } from "./Button";
import { ICON_BUTTON_ACTIVE } from "./presets";

export interface IconButtonProps extends Omit<ButtonProps, "children" | "aria-label"> {
  label: string;
  icon: ReactNode;
  active?: boolean;
  title?: string;
}

/** Круглая иконочная кнопка с обязательной доступной подписью. */
export function IconButton({
  label,
  icon,
  active = false,
  title,
  variant = "ghost",
  size = "icon",
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      {...props}
      variant={variant}
      size={size}
      aria-label={label}
      title={title ?? label}
      className={cn(active && ICON_BUTTON_ACTIVE, className)}
    >
      {icon}
    </Button>
  );
}
