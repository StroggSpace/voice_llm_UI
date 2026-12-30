import type { NotificationKind, NotificationSeverity } from "../lib/notifications";

export const NOTIFICATION_KEYS = {
  network: "assistant-network",
  actionError: "action-error",
  actionSend: "action-send",
  actionForm: "action-form",
  actionPermission: "action-permission",
  actionCancelForm: "action-cancel-form",
  actionPin: "action-pin",
  actionUnpin: "action-unpin",
  actionComplete: "action-complete",
  actionReopen: "action-reopen",
  taskComplete: (taskId: string) => `task-complete-${taskId}`,
  settingsError: "settings-error",
  settingsSaved: "settings-saved",
  pwaOffline: "pwa-offline",
  pwaUpdate: "pwa-update",
} as const;

export const NOTIFICATION_KIND_LABELS: Record<NotificationKind, string> = {
  pwa: "PWA",
  network: "NET",
  service: "SVC",
  task: "TASK",
  settings: "CFG",
};

export const NOTIFICATION_SEVERITY_LABELS: Record<NotificationSeverity, string> = {
  info: "INFO",
  success: "OK",
  warning: "WARN",
  error: "ERR",
};

export const NOTIFICATION_DEFAULT_DURATION: Record<NotificationSeverity, number> = {
  info: 5500,
  success: 4500,
  warning: 8000,
  error: 9000,
};

export const NOTIFICATION_COPY = {
  networkTitle: "Ошибка связи с ассистентом",
  actionErrorTitle: "Не удалось выполнить действие",
  sendErrorTitle: "Не удалось отправить сообщение",
  formErrorTitle: "Не удалось ответить на вопрос",
  permissionErrorTitle: "Не удалось отправить подтверждение",
  retry: "Повторить",
  ariaLabel: "Уведомления",
  close: "Закрыть уведомление",
  closeTitle: "Закрыть",
  offlineTitle: "Нет подключения к сети",
  offlineDescription: "Ассистент недоступен без интернета.",
  updateTitle: "Доступно обновление",
  updateDescription: "Новая версия интерфейса готова к установке.",
  updateAction: "Обновить",
  taskFinishedDuration: 9000,
} as const;
