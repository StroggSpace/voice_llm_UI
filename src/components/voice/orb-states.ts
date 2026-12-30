export type OrbState =
  | "idle"
  | "connecting"
  | "listening"
  | "thinking"
  | "speaking"
  | "error";

export const ORB_STATE_LABELS: Record<OrbState, string> = {
  idle: "ОЖИДАНИЕ",
  connecting: "ПОДКЛЮЧЕНИЕ",
  listening: "СЛУШАЮ",
  thinking: "ДУМАЮ",
  speaking: "ГОВОРЮ",
  error: "ОШИБКА",
};
