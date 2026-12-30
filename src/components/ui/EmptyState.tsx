import type { ReactNode } from "react";
import { cn } from "../../lib/utils/cn";
import type { IconComponent } from "../../config/types";
import { EMPTY_TITLE_CLASS } from "./presets";

export interface EmptyStateProps {
  icon?: IconComponent;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
  titleClassName?: string;
}

/** Единое пустое состояние: иконка, заголовок, описание, действие. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact = false,
  titleClassName,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-center",
        compact ? "p-4" : "p-6",
        className,
      )}
    >
      {Icon ? (
        <div className="flex size-control items-center justify-center rounded-card border border-border/80 bg-card/60 text-muted-foreground">
          <Icon className="size-icon" aria-hidden="true" />
        </div>
      ) : null}
      <div className="flex max-w-md flex-col gap-1.5">
        <p className={cn(EMPTY_TITLE_CLASS, titleClassName)}>{title}</p>
        {description ? (
          <p className="text-xs leading-relaxed text-muted-foreground/80">{description}</p>
        ) : null}
      </div>
      {action ? <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
