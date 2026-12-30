import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@ui-sdk/react/button";
import {
  dismissNotification,
  useNotifications,
  type AppNotification,
  type NotificationSeverity,
} from "../lib/notifications";
import { BTN_SECONDARY } from "./chat/styles";

const SEVERITY_STYLES: Record<
  NotificationSeverity,
  { border: string; label: string; bar: string }
> = {
  error: {
    border: "border-red-400/50",
    label: "text-red-600 dark:text-red-300",
    bar: "bg-red-500",
  },
  warning: {
    border: "border-amber-400/50",
    label: "text-amber-700 dark:text-amber-300",
    bar: "bg-amber-500",
  },
  success: {
    border: "border-emerald-400/50",
    label: "text-emerald-700 dark:text-emerald-300",
    bar: "bg-emerald-500",
  },
  info: {
    border: "border-primary/40",
    label: "text-primary",
    bar: "bg-primary",
  },
};

const KIND_LABELS: Record<AppNotification["kind"], string> = {
  pwa: "PWA",
  network: "NET",
  service: "SVC",
  task: "TASK",
  settings: "CFG",
};

function NotificationCard({
  notification,
  onDismiss,
}: {
  notification: AppNotification;
  onDismiss: (id: string) => void;
}) {
  const styles = SEVERITY_STYLES[notification.severity];

  useEffect(() => {
    if (!notification.dismissible || notification.duration === null) return;
    const timer = window.setTimeout(() => {
      onDismiss(notification.id);
    }, notification.duration);
    return () => window.clearTimeout(timer);
  }, [
    notification.id,
    notification.duration,
    notification.updatedAt,
    notification.dismissible,
    onDismiss,
  ]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 18, scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      className={`pointer-events-auto relative overflow-hidden rounded-lg border ${styles.border} bg-card/95 text-card-foreground shadow-xl backdrop-blur`}
    >
      <div className={`absolute inset-y-0 left-0 w-[2px] ${styles.bar}`} aria-hidden="true" />
      <div className="flex items-start gap-3 pl-4 pr-3 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em]">
            <span className={styles.label}>{KIND_LABELS[notification.kind]}</span>
            <span className="text-muted-foreground/60">/</span>
            <span className={styles.label}>{notification.severity}</span>
          </div>
          <p className="mt-1 text-sm font-semibold leading-snug tracking-tight">
            {notification.title}
          </p>
          {notification.description ? (
            <p className="mt-0.5 break-words text-xs leading-relaxed text-muted-foreground">
              {notification.description}
            </p>
          ) : null}
          {notification.actions.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {notification.actions.map((action) => (
                <Button
                  key={action.label}
                  type="button"
                  className={`${BTN_SECONDARY} h-7 rounded-md px-2.5 text-xs`}
                  onClick={() => {
                    void action.onClick();
                    onDismiss(notification.id);
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
        {notification.dismissible ? (
          <button
            type="button"
            aria-label="Закрыть уведомление"
            title="Закрыть"
            className="-mr-0.5 -mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-base leading-none text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            onClick={() => onDismiss(notification.id)}
          >
            ×
          </button>
        ) : null}
      </div>
    </motion.div>
  );
}

/** Единый центр уведомлений: PWA, сеть, сервис, задачи и настройки. */
export function NotificationCenter() {
  const notifications = useNotifications();

  return (
    <div
      aria-live="polite"
      aria-label="Уведомления"
      className="pointer-events-none fixed right-3 top-[max(4.25rem,calc(env(safe-area-inset-top)+3.75rem))] z-[90] flex w-[calc(100vw-1.5rem)] flex-col gap-2 sm:w-[23rem]"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {notifications.map((notification) => (
          <NotificationCard
            key={notification.id}
            notification={notification}
            onDismiss={dismissNotification}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
