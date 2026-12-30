/** Тонкий типизированный клиент HTTP API бэкенда (cookie-сессия, без токенов в JS). */

const JSON_HEADERS = { "Content-Type": "application/json" } as const;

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
  const response = await fetch("/api/logout", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: JSON_HEADERS,
    body: "{}",
  });
  await ensureOk(response);
}
