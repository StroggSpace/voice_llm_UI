import { useEffect } from "react";

/** Автоскрытие временного уведомления по duration/updatedAt. */
export function useAutoDismiss(
  dismissible: boolean,
  duration: number | null,
  updatedAt: number,
  onDismiss: () => void,
): void {
  useEffect(() => {
    if (!dismissible || duration === null) return;
    const timer = window.setTimeout(onDismiss, duration);
    return () => window.clearTimeout(timer);
  }, [dismissible, duration, updatedAt, onDismiss]);
}
