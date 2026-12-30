import { useSyncExternalStore } from "react";

export type NotificationKind = "pwa" | "network" | "service" | "task" | "settings";
export type NotificationSeverity = "info" | "success" | "warning" | "error";

export interface NotificationAction {
  label: string;
  onClick: () => void | Promise<void>;
}

export interface NotificationInput {
  key?: string;
  kind?: NotificationKind;
  severity?: NotificationSeverity;
  title: string;
  description?: string;
  actions?: NotificationAction[];
  duration?: number | null;
  dismissible?: boolean;
}

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  severity: NotificationSeverity;
  title: string;
  description?: string;
  actions: NotificationAction[];
  duration: number | null;
  dismissible: boolean;
  createdAt: number;
  updatedAt: number;
}

const listeners = new Set<() => void>();
let items: AppNotification[] = [];
let counter = 0;

function emit() {
  for (const listener of listeners) listener();
}

function defaultDuration(severity: NotificationSeverity): number {
  switch (severity) {
    case "error":
      return 9000;
    case "warning":
      return 8000;
    case "success":
      return 4500;
    default:
      return 5500;
  }
}

/** Добавить или обновить уведомление (по key) в едином центре. */
export function notify(input: NotificationInput): string {
  const severity = input.severity ?? "info";
  const id = input.key ?? `notification-${++counter}`;
  const existingIndex = items.findIndex((item) => item.id === id);
  const now = Date.now();
  const next: AppNotification = {
    id,
    kind: input.kind ?? "service",
    severity,
    title: input.title,
    description: input.description,
    actions: input.actions ?? [],
    duration: input.duration === undefined ? defaultDuration(severity) : input.duration,
    dismissible: input.dismissible ?? true,
    createdAt: existingIndex >= 0 ? items[existingIndex].createdAt : now,
    updatedAt: now,
  };

  if (existingIndex >= 0) {
    const previous = items[existingIndex];
    if (
      previous.kind === next.kind &&
      previous.severity === next.severity &&
      previous.title === next.title &&
      previous.description === next.description &&
      previous.duration === next.duration &&
      previous.dismissible === next.dismissible
    ) {
      return id;
    }
    items = items.map((item, index) => (index === existingIndex ? next : item));
  } else {
    items = [next, ...items];
  }
  emit();
  return id;
}

/** Удалить уведомление по id или key. */
export function dismissNotification(id: string | null | undefined): void {
  if (!id) return;
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) return;
  items = next;
  emit();
}

/** Удалить все уведомления (например, при выходе). */
export function dismissAllNotifications(): void {
  if (items.length === 0) return;
  items = [];
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AppNotification[] {
  return items;
}

/** Подписка React на единый список уведомлений. */
export function useNotifications(): AppNotification[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
