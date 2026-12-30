import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "../../lib/utils/cn";
import { FieldContext, useFieldContext } from "./field-context";
import {
  FIELD_DESCRIPTION_CLASS,
  FIELD_ERROR_CLASS,
  FIELD_LABEL_CLASS,
} from "./presets";

export interface FieldProps {
  name?: string;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** Поле формы: связывает label и контрол через общий id. */
export function Field({ name, id, className, children }: FieldProps) {
  const generatedId = useId();
  const controlId = id ?? name ?? generatedId;
  return (
    <FieldContext.Provider value={{ id: controlId, name }}>
      <div
        data-field={name}
        className={cn("flex min-w-0 flex-col gap-2", className)}
      >
        {children}
      </div>
    </FieldContext.Provider>
  );
}

export function FieldLabel({
  className,
  htmlFor,
  ...props
}: ComponentPropsWithoutRef<"label">) {
  const field = useFieldContext();
  return (
    <label
      {...props}
      htmlFor={htmlFor ?? field?.id}
      className={cn(FIELD_LABEL_CLASS, className)}
    />
  );
}

export function FieldDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  return (
    <p {...props} className={cn(FIELD_DESCRIPTION_CLASS, className)} />
  );
}

/** Обычный label для нативных контролов вне Field. */
export function Label({
  className,
  ...props
}: ComponentPropsWithoutRef<"label">) {
  return <label {...props} className={cn(FIELD_LABEL_CLASS, className)} />;
}

/** Текст ошибки поля/формы. */
export function FieldError({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  return <p role="alert" {...props} className={cn(FIELD_ERROR_CLASS, className)} />;
}
