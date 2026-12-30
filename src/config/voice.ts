import type { APIRequest, PipecatClientOptions } from "@pipecat-ai/client-js";

export type OrbState = "idle" | "connecting" | "listening" | "thinking" | "speaking" | "error";

export const ORB_STATE_ID: Record<OrbState, number> = {
  idle: 0,
  connecting: 1,
  listening: 2,
  thinking: 3,
  speaking: 4,
  error: 5,
};

export const ORB_STATE_LABELS: Record<OrbState, string> = {
  idle: "ОЖИДАНИЕ",
  connecting: "ПОДКЛЮЧЕНИЕ",
  listening: "СЛУШАЮ",
  thinking: "ДУМАЮ",
  speaking: "ГОВОРЮ",
  error: "ОШИБКА",
};

export const ORB_STATE_HINTS: Record<OrbState, string> = {
  idle: "Нажмите «Подключиться», чтобы начать диалог",
  connecting: "Устанавливаем соединение…",
  listening: "Говорите — ассистент слушает",
  thinking: "Ассистент обдумывает ответ…",
  speaking: "Ассистент говорит",
  error: "Проверьте ошибку ниже",
};

export const VOICE_CONFIG = {
  thinkingTimeoutMs: 6000,
} as const;

export const VOICE_CLIENT_OPTIONS: Partial<PipecatClientOptions> = {
  enableMic: true,
  enableCam: false,
};

export const VOICE_START_BOT: APIRequest = {
  endpoint: "/api/ws-ticket",
  requestData: {},
};

export const VOICE_COPY = {
  title: "Голосовой диалог",
  loading: "Голос…",
  assistantLabel: "Ассистент",
  clientLabel: "Вы",
  connect: "Подключиться",
  connecting: "Подключение…",
  retry: "Повторить",
  closeConnected: "Завершить голосовой диалог",
  closeIdle: "Закрыть голосовой режим",
  closeTitleConnected: "Завершить",
  closeTitleIdle: "Закрыть",
  micError: "Не удалось получить доступ к микрофону. Разрешите доступ в браузере.",
  transcriptAria: "Транскрипт голосового диалога",
} as const;
