# voice_llm_UI

PWA-клиент голосового ассистента: **React 19 + Vite 8 + TypeScript 6 + Tailwind 4**
и официальные рельсы Pipecat — **Voice UI Kit 0.14.2**, `@pipecat-ai/client-js` 1.20.0,
`@pipecat-ai/client-react` 1.13.0, `@pipecat-ai/websocket-transport` 1.9.1.

Свой код — только тонкий слой: экран входа, композиция голосового экрана из компонентов
Voice UI Kit, CSS-токены темы, PWA-обвязка и HTTP-клиент к бэкенду. Транспорт, состояние
соединения, аудио, визуализатор, транскрипт и тема — из Pipecat.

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

Вход полностью нарисован во фронтенде (`LoginScreen`); HTML-формы на бэкенде нет.
Секретов в JS-бандле нет: cookie HttpOnly, WS-тикет выдаётся сервером на сессию.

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
src/App.tsx                машина состояний авторизации, lazy-загрузка VoiceApp
src/lib/api.ts             fetch-обёртки /api/session, /api/login, /api/logout
src/components/LoginScreen.tsx   вход по коду на примитивах UI Kit
src/components/VoiceApp.tsx      PipecatAppBase + WebSocketTransport + UI Kit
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
