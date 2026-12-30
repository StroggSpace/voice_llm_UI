import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../lib/utils/cn";
import type { BadgeTone } from "../../config/types";
import { BADGE_BASE, BADGE_TONES } from "./presets";

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  tone?: BadgeTone;
  children: ReactNode;
}

/** Статусный бейдж (статусы задач, счётчики, метки). */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span {...props} className={cn(BADGE_BASE, BADGE_TONES[tone], className)} />;
}
