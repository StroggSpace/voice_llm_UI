import { usePwaNotifications } from "../hooks/usePwaNotifications";

/** Мост PWA/сети в единый центр уведомлений (сам ничего не рисует). */
export function PwaStatus() {
  usePwaNotifications();
  return null;
}
