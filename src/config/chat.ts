export const CHAT_QUICK_PROMPTS = [
  { label: "Что в заметках?", prompt: "Что сейчас есть в заметках?" },
  { label: "Найти в архиве", prompt: "Найди в архиве " },
  { label: "Создать заметку", prompt: "Создай заметку " },
] as const;

export const CHAT_INPUT_CONFIG = {
  maxLength: 8000,
} as const;

export const CHAT_SCROLL_CONFIG = {
  stickThresholdPx: 28,
  userIntentTtlMs: 240,
} as const;

export const CHAT_COPY = {
  emptyTitle: "ЧЕМ ПОМОЧЬ?",
  emptyDescription:
    "Напишите сообщение или включите голосовой диалог. Простые вопросы ассистент разберёт сам, а для заметок подключит исполнителя.",
  inputLabel: "Сообщение ассистенту",
  inputPlaceholder: "Спросите ассистента…",
  send: "Отправить",
  sending: "Отправка",
  voiceOpen: "Голосовой диалог",
  blockedForm: "Сначала ответьте на уточняющий вопрос.",
  blockedPermission: "Сначала подтвердите или отклоните действие.",
  blockedRunning: "Ассистент отвечает…",
  jumpDown: "Вниз",
  assistantBadge: ">",
  emptyTaskTitle: "Сообщений пока нет",
  emptyTaskMessages: "Ассистент напишет сюда, когда задача начнёт выполняться.",
  taskBack: "Вернуться к диалогу",
  taskBackTitle: "К диалогу",
  taskActiveLabel: "Активная задача",
  taskUnpin: "Открепить",
  taskComplete: "Завершить задачу",
  taskReopen: "Вернуть в работу",
} as const;
