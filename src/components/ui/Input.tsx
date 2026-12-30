import type { ComponentProps } from "react";
import { Input as SdkInput } from "@ui-sdk/react/input";
import { Textarea as SdkTextarea } from "@ui-sdk/react/textarea";
import { cn } from "../../lib/utils/cn";
import { COMPOSER_TEXTAREA_CLASS, INPUT_CLASS, TEXTAREA_CLASS } from "./presets";

type SdkInputProps = Omit<ComponentProps<typeof SdkInput>, "className"> & {
  className?: string;
};

type SdkTextareaProps = Omit<ComponentProps<typeof SdkTextarea>, "className"> & {
  className?: string;
  variant?: "default" | "plain";
};

export function Input({ className, ...props }: SdkInputProps) {
  return <SdkInput {...props} className={cn(INPUT_CLASS, className)} />;
}

export function Textarea({
  className,
  variant = "default",
  ...props
}: SdkTextareaProps) {
  return (
    <SdkTextarea
      {...props}
      className={cn(
        variant === "plain" ? COMPOSER_TEXTAREA_CLASS : TEXTAREA_CLASS,
        className,
      )}
    />
  );
}
