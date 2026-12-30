import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../lib/utils/cn";
import {
  SURFACE_BASE,
  SURFACE_PADDING,
  SURFACE_VARIANTS,
  type SurfacePadding,
  type SurfaceVariant,
} from "./presets";

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  variant?: SurfaceVariant;
  padding?: SurfacePadding;
}

/** Базовая поверхность/карточка на токенах темы. */
export function Card({
  variant = "default",
  padding = "md",
  className,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={cn(SURFACE_BASE, SURFACE_VARIANTS[variant], SURFACE_PADDING[padding], className)}
    />
  );
}
