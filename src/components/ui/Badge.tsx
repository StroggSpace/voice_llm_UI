import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../lib/utils/cn";
import type { BadgeTone } from "../../config/types";
import {
  BADGE_BASE,
  BADGE_TONES,
  STATUS_DOT_ACTIVE,
  STATUS_DOT_BASE,
  STATUS_DOT_IDLE,
} from "./presets";

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  tone?: BadgeTone;
  children: ReactNode;
}

/** Статусный бейдж (статусы задач, счётчики, метки). */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span {...props} className={cn(BADGE_BASE, BADGE_TONES[tone], className)} />;
}

/** Пульсирующая/спокойная точка статуса в шапке и меню. */
export function StatusDot({ active = false, className }: { active?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(STATUS_DOT_BASE, active ? STATUS_DOT_ACTIVE : STATUS_DOT_IDLE, className)}
    />
  );
}
