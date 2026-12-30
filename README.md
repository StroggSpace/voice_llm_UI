# voice_llm_UI

PWA-клиент голосового ассистента: **React 19 + Vite 8 + TypeScript 6 + Tailwind 4**
и официальные рельсы Pipecat — **Voice UI Kit 0.14.2**, `@pipecat-ai/client-js` 1.20.0,
`@pipecat-ai/client-react` 1.13.0, `@pipecat-ai/websocket-transport` 1.9.1.

Свой код — только тонкий слой: экран входа, голосовой экран из компонентов Voice UI Kit,
текстовый режим (чат, задачи-исполнители, формы и permission-карточки), CSS-токены темы,
PWA-обвязка и HTTP-клиент к бэкенду. Транспорт, состояние соединения, аудио, визуализатор,
транскрипт и тема — из Pipecat.

После входа доступны два режима с переключением в шапке (выбор запоминается в
`localStorage`): **Голос** (Pipecat WebSocket) и **Чат** (текстовый режим через HTTP API).

## Стек и детерминированность

- Node **24.21.0** (`.node-version`, `engines`), npm 11, `engine-strict=true`.
- Все версии в `package.json` зафиксированы точно (без `^`), `package-lock.json` в репозитории.
- Установка: `npm ci`; сборка: `npm run build` (`tsc -b && vite build`).
- Шрифты `@fontsource-variable/geist` и `geist-mono` лежат в бандле — внешних CDN
  и сетевых запросов в рантайме нет.
- Тема — один файл `src/theme.css` с CSS-переменными Voice UI Kit (светлая/тёмная);
  переключатель — `ThemeMenu` на примитивах UI Kit и `useTheme`.
- Состояние авторизации — явная машина состояний (`loading / authenticated /
  unauthenticated / error`), состояние соединения — `usePipecatConnectionState`.
- PWA: Workbox precache только статики, `skipWaiting: false`, `clientsClaim: false`,
  обновление применяется кнопкой в баннере (не посреди разговора); `/api`, `/healthz`
  и `/ws` не кешируются и не перехватываются service worker'ом.

## Контракт с бэкендом

Бэкенд (FastAPI на VM `voice`, `/opt/voice`) отдаёт эту же PWA со своего origin:

| Метод | Путь | Назначение |
|---|---|---|
| `GET` | `/api/session` | `{authenticated: boolean}` по HttpOnly cookie `voice_session` |
| `POST` | `/api/login` | `{code}` → 200 + cookie или 401 |
| `POST` | `/api/logout` | удалить cookie |
| `POST` | `/api/ws-ticket` | только с cookie → `{wsUrl, token}` (короткоживущий тикет) |
| `WS` | `/ws?token=<ticket>` | голосовая сессия Pipecat; нужны cookie и тикет |
| `GET` | `/api/chat` | история оркестратора, `pinned_task`/`pinned_task_messages`, `pending_forms`, `pending_permissions`, `running` |
| `POST` | `/api/chat/message` | `{text}` → отправить текстовое сообщение оркестратору |
| `POST`/`DELETE` | `/api/chat/pin` | закрепить `{task_id}`/открепить задачу; при выборе paused-задачи возобновляет её (`resumed`) |
| `GET` | `/api/tasks?status=active,paused,completed` | задачи executor со статусами (серверный фильтр) |
| `POST` | `/api/tasks/{id}/complete` | пометить задачу завершённой (только пользователь) |
| `POST` | `/api/tasks/{id}/reopen` | вернуть завершённую задачу в работу |
| `GET` | `/api/tasks/{id}/messages` | сообщения задачи |
| `POST` | `/api/forms/{id}/reply` | `{answer: {...}}` → ответ на уточняющие вопросы из чата |
| `POST` | `/api/forms/{id}/cancel` | `{message?}` → отменить форму |
| `POST` | `/api/permissions/{id}/reply` | `{decision: "once"\|"always"\|"reject"}` → подтвердить/отклонить действие executor из чата |
| `GET` | `/api/settings` | runtime-настройки голоса (голос Silero, VAD stop, idle timeout), дефолты и допустимые опции |
| `PATCH` | `/api/settings` | изменить subset настроек голоса; валидация allowlist/диапазонов |
| `POST` | `/api/settings/reset` | сбросить runtime-настройки к значениям из `.env` |

Вход полностью нарисован во фронтенде (`LoginScreen`); HTML-формы на бэкенде нет.
Секретов в JS-бандле нет: cookie HttpOnly, WS-тикет выдаётся сервером на сессию.
Текстовый режим опрашивает `/api/chat` и `/api/tasks` (интервал 2 с) и показывает
уведомление о завершившейся фоновой задаче.

## Разработка

Бэкенд слушает только `127.0.0.1:8765` на VM, поэтому для локальной разработки
пробрасываем порт и проксируем его через Vite:

```bash
ssh -N -L 8765:127.0.0.1:8765 user@voice-host
npm ci
npm run dev          # http://localhost:5173
```

Vite проксирует `/api`, `/healthz`, `/ws` на `http://127.0.0.1:8765` с сохранением
`Host`, поэтому cookie и `wsUrl` из `/api/ws-ticket` указывают на `localhost:5173`.

Проверки:

```bash
npm run lint
npm run typecheck
npm run build
```

## Структура

```
index.html                 meta для PWA/iOS, viewport-fit=cover
vite.config.ts             React + Tailwind + VitePWA, dev-proxy на 8765
public/icons/              иконки 192/512/maskable/apple-touch (единый SVG-исходник)
src/main.tsx               шрифты, токены, ThemeProvider, StrictMode
src/App.tsx                авторизация, переключение режимов Голос/Чат, lazy-загрузка
src/lib/api.ts             типизированные fetch-обёртки всего HTTP API бэкенда
src/components/LoginScreen.tsx   вход по коду на примитивах UI Kit
src/components/VoiceApp.tsx      PipecatAppBase + WebSocketTransport + UI Kit
src/components/ChatApp.tsx       текстовый режим: опрос, шапка, уведомления, вкладки
src/components/chat/             TasksPanel, ChatPanel, PinnedTaskPanel,
                                 FormCard, PermissionCard, ChatMessageList, styles
src/components/SettingsDialog.tsx модалка настроек голоса (голос, VAD, idle timeout)
src/components/ThemeMenu.tsx     выбор темы (светлая/тёмная/системная)
src/components/PwaStatus.tsx     баннеры офлайна/обновления/готовности к офлайну
src/theme.css              токены Voice UI Kit + Tailwind 4
```

## Деплой

Собрать и положить `dist/` в `/opt/voice/web/dist` на VM, затем перезапустить `voice`:

```bash
npm run build
ssh user@voice-host 'rm -rf /opt/voice/web/dist && mkdir -p /opt/voice/web/dist'
COPYFILE_DISABLE=1 tar --no-xattrs -C dist -cf - . | ssh user@voice-host 'tar -C /opt/voice/web/dist -xf -'
ssh user@voice-host 'sudo systemctl restart voice'
```

FastAPI сам отдаёт `index.html`, `/assets/*` (immutable), `sw.js` и `manifest.webmanifest`
(`no-cache`), а также `/api/*`, `/healthz`, `/ws`.
