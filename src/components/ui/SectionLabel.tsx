import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../lib/utils/cn";
import { SECTION_LABEL_CLASS } from "./presets";

export function SectionLabel({
  className,
  ...props
}: ComponentPropsWithoutRef<"span">) {
  return <span {...props} className={cn(SECTION_LABEL_CLASS, className)} />;
}
