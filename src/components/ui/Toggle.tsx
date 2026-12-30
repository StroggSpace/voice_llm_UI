import type { ComponentProps, ReactNode } from "react";
import { Toggle as SdkToggle, ToggleGroup as SdkToggleGroup } from "@ui-sdk/react/toggle";
import { cn } from "../../lib/utils/cn";
import { TOGGLE_CHIP_CLASS, TOGGLE_GROUP_CLASS } from "./presets";

type SdkToggleProps = Omit<ComponentProps<typeof SdkToggle>, "className"> & {
  className?: string;
};

export function ChipToggle({ className, ...props }: SdkToggleProps) {
  return <SdkToggle {...props} className={cn(TOGGLE_CHIP_CLASS, className)} />;
}

export interface ChipToggleGroupProps {
  value: string[];
  onValueChange: (value: string[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}

export function ChipToggleGroup({
  value,
  onValueChange,
  multiple = false,
  disabled = false,
  ariaLabel,
  className,
  children,
}: ChipToggleGroupProps) {
  return (
    <SdkToggleGroup
      multiple={multiple}
      disabled={disabled}
      aria-label={ariaLabel}
      value={value}
      onValueChange={(next: string[]) => onValueChange(next)}
      className={cn(TOGGLE_GROUP_CLASS, className)}
    >
      {children}
    </SdkToggleGroup>
  );
}
