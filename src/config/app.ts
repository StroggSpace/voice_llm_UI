/** Базовые константы приложения: название, иконки, опрос, query-параметры. */
export const APP_CONFIG = {
  name: "Ассистент",
  title: "Голосовой ассистент",
  iconSrc: "/icons/icon-192.png",
  locale: "ru-RU",
  themeStorageKey: "voice-theme",
} as const;

export const WORKSPACE_CONFIG = {
  pollIntervalMs: 2000,
} as const;

export const SHORTCUT_PARAMS = {
  voice: { key: "action", value: "voice" },
  tasks: { key: "view", value: "tasks" },
  settings: { key: "settings", value: "1" },
} as const;

export const WORKSPACE_COPY = {
  loading: "Загрузка…",
  loadingSession: "Проверка сессии…",
  loadErrorTitle: "Нет связи с сервером",
  retryLoad: "Повторить загрузку",
  retry: "Повторить",
  sessionErrorDefault: "Неизвестная ошибка",
  offlineError: "Нет связи с сервером. Проверьте подключение к сети.",
  menuOpen: "Открыть меню",
  menuClose: "Закрыть меню",
  menuTitle: "Меню",
  settingsTitle: "Настройки",
  status: {
    loading: "Загрузка…",
    pendingForm: "Нужен ответ на вопрос",
    pendingPermission: "Нужно подтверждение",
    running: "Ассистент отвечает…",
    voice: "Голосовой режим",
    online: "На связи",
  },
} as const;
