import type { ComponentProps, ReactNode } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import {
  Dialog as SdkDialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import { cn } from "../../lib/utils/cn";
import {
  BUTTON_BASE,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  FOCUS_RING,
  MODAL_BACKDROP_CLASS,
  MODAL_BODY_CLASS,
  MODAL_CONTENT_BASE,
  MODAL_EYEBROW_CLASS,
  MODAL_FOOTER_CLASS,
  MODAL_SIZES,
  type ModalSize,
} from "./presets";

export function Modal(props: ComponentProps<typeof SdkDialog>) {
  return <SdkDialog {...props} />;
}

export interface ModalContentProps extends Omit<ComponentProps<typeof DialogContent>, "className"> {
  size?: ModalSize;
  className?: string;
  children: ReactNode;
}

export function ModalContent({
  size = "md",
  className,
  children,
  ...props
}: ModalContentProps) {
  return (
    <>
      <DialogBackdrop className={MODAL_BACKDROP_CLASS} />
      <DialogContent
        {...props}
        className={cn(MODAL_CONTENT_BASE, MODAL_SIZES[size], className)}
      >
        {children}
      </DialogContent>
    </>
  );
}

export function ModalHeader({
  eyebrow,
  title,
  description,
  closeLabel,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  closeLabel: string;
}) {
  return (
    <div className="flex shrink-0 items-start justify-between gap-3">
      <div className="min-w-0">
        {eyebrow ? <p className={MODAL_EYEBROW_CLASS}>{eyebrow}</p> : null}
        <DialogTitle className="mt-1 text-base font-semibold tracking-tight">
          {title}
        </DialogTitle>
        {description ? (
          <DialogDescription className="mt-1 text-sm text-muted-foreground">
            {description}
          </DialogDescription>
        ) : null}
      </div>
      <DialogClose
        aria-label={closeLabel}
        className={cn(
          BUTTON_BASE,
          BUTTON_SIZES.icon,
          BUTTON_VARIANTS.ghost,
          FOCUS_RING,
        )}
      >
        <XMarkIcon className="size-5" aria-hidden="true" />
      </DialogClose>
    </div>
  );
}

export function ModalBody({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cn(MODAL_BODY_CLASS, className)} />;
}

export function ModalFooter({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cn(MODAL_FOOTER_CLASS, className)} />;
}

export function ModalTitle({ className, ...props }: ComponentProps<typeof DialogTitle>) {
  return <DialogTitle {...props} className={className} />;
}

export function ModalDescription({
  className,
  ...props
}: ComponentProps<typeof DialogDescription>) {
  return <DialogDescription {...props} className={className} />;
}
