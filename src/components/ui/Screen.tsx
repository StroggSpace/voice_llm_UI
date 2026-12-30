import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../lib/utils/cn";
import { SCREEN_BODY_CLASS, SCREEN_CLASS, SCREEN_COLUMN_CLASS } from "./presets";

/** Каркас экрана рабочего пространства (диалог, задача, голос). */
export function Screen({ className, ...props }: ComponentPropsWithoutRef<"section">) {
  return <section {...props} className={cn(SCREEN_CLASS, className)} />;
}

/** Центрированная колонка контента основного экрана. */
export function ScreenBody({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={cn(SCREEN_BODY_CLASS, className)} />;
}

/** Колонка фиксированных элементов экрана с боковыми отступами. */
export function ScreenColumn({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={cn(SCREEN_COLUMN_CLASS, className)} />;
}
