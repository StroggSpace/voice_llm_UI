/** Тонкий типизированный клиент HTTP API бэкенда (cookie-сессия, без токенов в JS). */

import { API_JSON_HEADERS } from "../config/api";

const JSON_HEADERS = API_JSON_HEADERS;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function ensureOk(response: Response): Promise<void> {
  if (response.ok) return;
  let detail = `HTTP ${response.status}`;
  try {
    const body = (await response.json()) as { detail?: unknown };
    if (typeof body.detail === "string") detail = body.detail;
  } catch {
    // тело не JSON — оставляем статус
  }
  throw new ApiError(detail, response.status);
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    ...init,
  });
  await ensureOk(response);
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Проверить, есть ли действующая cookie-сессия. */
export async function fetchSession(): Promise<boolean> {
  const response = await fetch("/api/session", {
    credentials: "same-origin",
    cache: "no-store",
  });
  await ensureOk(response);
  const data = (await response.json()) as { authenticated?: boolean };
  return data.authenticated === true;
}

/** Войти по коду доступа. false — неверный код, исключение — сетевая/серверная ошибка. */
export async function login(code: string): Promise<boolean> {
  const response = await fetch("/api/login", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: JSON_HEADERS,
    body: JSON.stringify({ code }),
  });
  if (response.status === 401) return false;
  await ensureOk(response);
  return true;
}

/** Выйти: сервер удаляет HttpOnly cookie. */
export async function logout(): Promise<void> {
  await requestJson<void>("/api/logout", {
    method: "POST",
    headers: JSON_HEADERS,
    body: "{}",
  });
}

export type TaskStatus = "active" | "paused" | "completed";

export interface ChatMessage {
  id?: string | null;
  role: "user" | "assistant";
  text: string;
  created?: number | null;
}

export interface TaskInfo {
  id: string;
  title: string;
  status: TaskStatus;
  completed: boolean;
  paused: boolean;
  outcome?: string | null;
  pinned: boolean;
  created?: number | null;
  updated?: number | null;
  agent?: string | null;
}

export interface FormOption {
  value: string;
  label: string;
  description?: string;
}

export interface FormField {
  key: string;
  title?: string;
  description?: string;
  type: "string" | "multiselect" | "number" | "integer" | "boolean" | "external" | string;
  options?: FormOption[];
  custom?: boolean;
  required?: boolean;
  default?: unknown;
  url?: string;
}

export interface PendingForm {
  id: string;
  sessionID: string;
  title: string;
  metadata?: Record<string, unknown>;
  fields: FormField[];
}

export interface PendingPermission {
  id: string;
  sessionID: string;
  action: string;
  resources: string[];
  message?: string;
  metadata?: Record<string, unknown>;
}

export interface ChatData {
  session_id: string;
  messages: ChatMessage[];
  pinned_task_id: string | null;
  pinned_task: TaskInfo | null;
  pinned_task_messages: ChatMessage[];
  pending_forms: PendingForm[];
  pending_permissions: PendingPermission[];
  running: boolean;
}

export interface TasksData {
  session_id: string;
  pinned_task_id: string | null;
  tasks: TaskInfo[];
}

/** Общий чат: история оркестратора, закреплённая задача, формы и permission. */
export function fetchChat(): Promise<ChatData> {
  return requestJson<ChatData>("/api/chat");
}

/** Отправить текстовое сообщение оркестратору. */
export function sendChatMessage(text: string): Promise<void> {
  return requestJson<void>("/api/chat/message", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ text }),
  });
}

/** Список задач-сессий executor (можно отфильтровать по статусам на сервере). */
export function fetchTasks(statuses?: TaskStatus[]): Promise<TasksData> {
  const query =
    statuses && statuses.length > 0
      ? `?status=${encodeURIComponent(statuses.join(","))}`
      : "";
  return requestJson<TasksData>(`/api/tasks${query}`);
}

/** Закрепить задачу за чатом; null — открепить. */
export function pinTask(taskId: string | null): Promise<{
  pinned_task_id: string | null;
  pinned_task: TaskInfo | null;
  resumed: boolean;
}> {
  return requestJson("/api/chat/pin", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ task_id: taskId }),
  });
}

/** Открепить задачу от чата. */
export function unpinTask(): Promise<void> {
  return requestJson<void>("/api/chat/pin", { method: "DELETE" });
}

/** Пометить задачу завершённой (только действие пользователя). */
export function completeTask(taskId: string): Promise<void> {
  return requestJson<void>(`/api/tasks/${encodeURIComponent(taskId)}/complete`, {
    method: "POST",
    headers: JSON_HEADERS,
    body: "{}",
  });
}

/** Снять отметку «завершена». */
export function reopenTask(taskId: string): Promise<void> {
  return requestJson<void>(`/api/tasks/${encodeURIComponent(taskId)}/reopen`, {
    method: "POST",
    headers: JSON_HEADERS,
    body: "{}",
  });
}

/** Ответить на форму уточняющих вопросов из чата. */
export function replyForm(formId: string, answer: Record<string, unknown>): Promise<void> {
  return requestJson<void>(`/api/forms/${encodeURIComponent(formId)}/reply`, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ answer }),
  });
}

/** Отменить форму уточняющих вопросов. */
export function cancelForm(formId: string, message?: string): Promise<void> {
  return requestJson<void>(`/api/forms/${encodeURIComponent(formId)}/cancel`, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(message ? { message } : {}),
  });
}

/** Ответить на запрос подтверждения прав (permission). */
export function replyPermission(
  requestId: string,
  decision: "once" | "always" | "reject",
  message?: string,
): Promise<void> {
  return requestJson<void>(
    `/api/permissions/${encodeURIComponent(requestId)}/reply`,
    {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(message ? { decision, message } : { decision }),
    },
  );
}

export interface SettingsData {
  tts_speaker: string;
  voice_vad_stop_secs: number;
  voice_idle_timeout_secs: number;
  options: { tts_speakers: string[] };
  defaults: {
    tts_speaker: string;
    voice_vad_stop_secs: number;
    voice_idle_timeout_secs: number;
  };
  overrides: Partial<{
    tts_speaker: string;
    voice_vad_stop_secs: number;
    voice_idle_timeout_secs: number;
  }>;
  active_voice_session: boolean;
}

export interface SettingsPatch {
  tts_speaker?: string;
  voice_vad_stop_secs?: number;
  voice_idle_timeout_secs?: number;
}

/** Текущие runtime-настройки голоса (без секретов). */
export function fetchSettings(): Promise<SettingsData> {
  return requestJson<SettingsData>("/api/settings");
}

/** Сохранить изменённые runtime-настройки голоса. */
export function updateSettings(patch: SettingsPatch): Promise<SettingsData> {
  return requestJson<SettingsData>("/api/settings", {
    method: "PATCH",
    headers: JSON_HEADERS,
    body: JSON.stringify(patch),
  });
}

/** Сбросить runtime-настройки к значениям из .env. */
export function resetSettings(): Promise<SettingsData> {
  return requestJson<SettingsData>("/api/settings/reset", {
    method: "POST",
    headers: JSON_HEADERS,
    body: "{}",
  });
}
