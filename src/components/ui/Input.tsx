import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "../../lib/utils/cn";
import { useFieldContext } from "./field-context";
import { COMPOSER_TEXTAREA_CLASS, INPUT_CLASS, TEXTAREA_CLASS } from "./presets";

export type InputProps = ComponentPropsWithoutRef<"input">;

export function Input({ className, id, ...props }: InputProps) {
  const field = useFieldContext();
  return (
    <input
      {...props}
      id={id ?? field?.id}
      className={cn(INPUT_CLASS, className)}
    />
  );
}

export interface TextareaProps extends ComponentPropsWithoutRef<"textarea"> {
  variant?: "default" | "plain";
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, variant = "default", id, ...props }, ref) {
    const field = useFieldContext();
    return (
      <textarea
        {...props}
        ref={ref}
        id={id ?? field?.id}
        className={cn(
          variant === "plain" ? COMPOSER_TEXTAREA_CLASS : TEXTAREA_CLASS,
          className,
        )}
      />
    );
  },
);
