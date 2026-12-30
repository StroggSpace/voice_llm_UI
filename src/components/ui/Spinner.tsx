import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/utils/cn";
import { SPINNER_SIZES } from "./presets";

export interface SpinnerProps {
  size?: keyof typeof SPINNER_SIZES;
  className?: string;
}

/** Единый индикатор загрузки. */
export function Spinner({ size = "md", className }: SpinnerProps) {
  return (
    <ArrowPathIcon
      aria-hidden="true"
      className={cn("shrink-0 animate-spin text-muted-foreground", SPINNER_SIZES[size], className)}
    />
  );
}
