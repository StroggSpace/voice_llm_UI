export const SETTINGS_DEFAULTS = {
  speaker: "kseniya",
  vadStop: "0.5",
  idleTimeout: "120",
} as const;

export const SETTINGS_LIMITS = {
  vadStop: { min: 0.05, max: 2.0, step: 0.05 },
  idleTimeout: { min: 10, max: 3600, step: 10 },
} as const;

export const FALLBACK_SPEAKERS = ["aidar", "baya", "kseniya", "xenia", "eugene"] as const;

export const SPEAKER_LABELS: Record<string, string> = {
  aidar: "Aidar — мужской",
  baya: "Baya — женский",
  kseniya: "Kseniya — женский",
  xenia: "Xenia — женский",
  eugene: "Eugene — мужской",
};

export const SETTINGS_COPY = {
  eyebrow: "Config / Voice",
  title: "Настройки голоса",
  description: "Голос, VAD и таймаут пустой сессии",
  loading: "Загрузка настроек…",
  speakerLabel: "Голос Silero",
  vadLabel: "VAD stop, сек",
  vadDescription:
    "Тишина после речи, после которой реплика считается законченной (0.05–2.0 с).",
  idleLabel: "Idle timeout, сек",
  idleDescription:
    "Пустая голосовая сессия закрывается через это время (10–3600 с).",
  activeSessionNote:
    "Сейчас идёт голосовая сессия — изменения применятся после переподключения.",
  nextSessionNote: "Изменения применятся к следующей голосовой сессии.",
  reset: "По умолчанию",
  resetting: "Сброс…",
  close: "Закрыть",
  save: "Сохранить",
  saving: "Сохранение…",
  closeAria: "Закрыть настройки",
  savedTitle: "Настройки сохранены",
  savedDescription: "Применятся к новой голосовой сессии.",
  resetTitle: "Настройки сброшены",
  resetDescription: "Вернулись значения из конфигурации по умолчанию.",
} as const;

export const SETTINGS_VALIDATION = {
  vadStop: "VAD stop должен быть числом от 0.05 до 2.0 с.",
  idleTimeout: "Idle timeout должен быть целым числом от 10 до 3600 с.",
  saveErrorTitle: "Не удалось сохранить настройки",
  resetErrorTitle: "Не удалось сбросить настройки",
} as const;
