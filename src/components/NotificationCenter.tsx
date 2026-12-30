import { useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import {
  NOTIFICATION_COPY,
  NOTIFICATION_KIND_LABELS,
  NOTIFICATION_SEVERITY_LABELS,
} from "../config/notifications";
import { useAutoDismiss } from "../hooks/useAutoDismiss";
import {
  dismissNotification,
  useNotifications,
  type AppNotification,
} from "../lib/notifications";
import { cn } from "../lib/utils/cn";
import {
  Button,
  IconButton,
  MONO_META_CLASS,
  NOTIFICATION_BASE,
  NOTIFICATION_TONE_BAR,
  NOTIFICATION_TONE_BORDER,
  NOTIFICATION_TONE_TEXT,
} from "./ui";

function NotificationActions({ notification }: { notification: AppNotification }) {
  if (notification.actions.length === 0) return null;
  return (
    <div className="mt-2.5 flex flex-wrap gap-1.5">
      {notification.actions.map((action) => (
        <Button
          key={action.label}
          size="sm"
          variant="secondary"
          onClick={() => {
            void action.onClick();
            dismissNotification(notification.id);
          }}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}

function NotificationCard({ notification }: { notification: AppNotification }) {
  const handleDismiss = useCallback(
    () => dismissNotification(notification.id),
    [notification.id],
  );

  useAutoDismiss(
    notification.dismissible,
    notification.duration,
    notification.updatedAt,
    handleDismiss,
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 18, scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      className={cn(
        NOTIFICATION_BASE,
        NOTIFICATION_TONE_BORDER[notification.severity] ?? NOTIFICATION_TONE_BORDER.info,
      )}
    >
      <div
        className={cn(
          "absolute inset-y-0 left-0 w-[2px]",
          NOTIFICATION_TONE_BAR[notification.severity] ?? NOTIFICATION_TONE_BAR.info,
        )}
        aria-hidden="true"
      />
      <div className="flex items-start gap-3 py-3 pl-4 pr-2">
        <div className="min-w-0 flex-1">
          <div className={cn("flex flex-wrap items-center gap-1.5", MONO_META_CLASS)}>
            <span
              className={
                NOTIFICATION_TONE_TEXT[notification.severity] ?? NOTIFICATION_TONE_TEXT.info
              }
            >
              {NOTIFICATION_KIND_LABELS[notification.kind]}
            </span>
            <span className="text-muted-foreground/60">/</span>
            <span
              className={
                NOTIFICATION_TONE_TEXT[notification.severity] ?? NOTIFICATION_TONE_TEXT.info
              }
            >
              {NOTIFICATION_SEVERITY_LABELS[notification.severity]}
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold leading-snug tracking-tight">
            {notification.title}
          </p>
          {notification.description ? (
            <p className="mt-0.5 break-words text-xs leading-relaxed text-muted-foreground">
              {notification.description}
            </p>
          ) : null}
          <NotificationActions notification={notification} />
        </div>
        {notification.dismissible ? (
          <IconButton
            label={NOTIFICATION_COPY.close}
            title={NOTIFICATION_COPY.closeTitle}
            icon={<XMarkIcon className="size-5" aria-hidden="true" />}
            onClick={handleDismiss}
            className="-mr-1 -mt-1 shrink-0"
          />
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
      aria-label={NOTIFICATION_COPY.ariaLabel}
      className="pointer-events-none fixed right-3 top-[max(4.25rem,calc(env(safe-area-inset-top)+3.75rem))] z-[90] flex w-[calc(100vw-1.5rem)] flex-col gap-2 sm:w-[23rem]"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {notifications.map((notification) => (
          <NotificationCard key={notification.id} notification={notification} />
        ))}
      </AnimatePresence>
    </div>
  );
}
