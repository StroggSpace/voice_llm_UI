import type { ComponentProps, ComponentPropsWithoutRef, ReactNode } from "react";
import {
  Field as SdkField,
  FieldDescription as SdkFieldDescription,
  FieldLabel as SdkFieldLabel,
} from "@ui-sdk/react/field";
import { cn } from "../../lib/utils/cn";
import {
  FIELD_DESCRIPTION_CLASS,
  FIELD_ERROR_CLASS,
  FIELD_LABEL_CLASS,
} from "./presets";

export interface FieldProps {
  name?: string;
  className?: string;
  children: ReactNode;
}

/** Поле формы на поведении UI SDK Field (связь label/control/description). */
export function Field({ name, className, children }: FieldProps) {
  return (
    <SdkField name={name} className={cn("flex flex-col gap-2", className)}>
      {children}
    </SdkField>
  );
}

type SdkLabelProps = Omit<ComponentProps<typeof SdkFieldLabel>, "className"> & {
  className?: string;
};

export function FieldLabel({ className, ...props }: SdkLabelProps) {
  return <SdkFieldLabel {...props} className={cn(FIELD_LABEL_CLASS, className)} />;
}

type SdkDescriptionProps = Omit<
  ComponentProps<typeof SdkFieldDescription>,
  "className"
> & {
  className?: string;
};

export function FieldDescription({ className, ...props }: SdkDescriptionProps) {
  return (
    <SdkFieldDescription
      {...props}
      className={cn(FIELD_DESCRIPTION_CLASS, className)}
    />
  );
}

/** Обычный label для нативных контролов вне UI SDK Field. */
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
