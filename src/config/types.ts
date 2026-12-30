import type { ComponentType, SVGProps } from "react";

/** Общий тип для компонентов-иконок (Heroicons и любые SVG-иконки). */
export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/** Семантические тона бейджей и статусов. */
export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger" | "muted";
