import type { ReactNode } from "react";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/utils/cn";
import type { IconComponent } from "../../config/types";
import { Button } from "./Button";
import { Card } from "./Card";
import { Spinner } from "./Spinner";

export function LoadingState({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn("flex flex-1 items-center justify-center gap-3 p-6", className)}
    >
      <Spinner size="lg" />
      <span className="font-mono text-xs uppercase tracking-status text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

export function ErrorState({
  title,
  message,
  onRetry,
  retryLabel,
  icon: Icon = ExclamationTriangleIcon,
  className,
  children,
}: {
  title: string;
  message?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  icon?: IconComponent;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("flex flex-1 items-center justify-center p-4", className)}>
      <Card className="flex max-w-sm flex-col items-center gap-3 text-center">
        <div className="flex size-control items-center justify-center rounded-card border border-destructive/30 bg-destructive/10 text-destructive">
          <Icon className="size-icon" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
        </div>
        {children}
        {onRetry && retryLabel ? (
          <Button variant="primary" onClick={onRetry}>
            {retryLabel}
          </Button>
        ) : null}
      </Card>
    </div>
  );
}
