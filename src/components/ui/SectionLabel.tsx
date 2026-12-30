import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../lib/utils/cn";
import { DIVIDER_CLASS, SECTION_LABEL_CLASS } from "./presets";

export function SectionLabel({
  className,
  ...props
}: ComponentPropsWithoutRef<"span">) {
  return <span {...props} className={cn(SECTION_LABEL_CLASS, className)} />;
}

export function Divider({ className, ...props }: ComponentPropsWithoutRef<"hr">) {
  return <hr {...props} className={cn(DIVIDER_CLASS, className)} />;
}
