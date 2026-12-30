# voice_llm_UI

PWA-клиент голосового ассистента: **React 19 + Vite 8 + TypeScript 6 + Tailwind 4**,
**Heroicons React 2.2.0** (единственный источник иконок, инлайн-SVG в коде нет),
**UI SDK** `@ui-sdk/react` / `@ui-sdk/core` 0.1.0-beta.26 (доступные поведения, диалоги,
выбор, командная палитра), **Motion 15.0.4** (`motion/react` —
layout/enter/exit-анимации, reduced-motion) и официальные рельсы Pipecat —
**Voice UI Kit 0.14.2**, `@pipecat-ai/client-js` 1.20.0, `@pipecat-ai/client-react` 1.13.0,
`@pipecat-ai/websocket-transport` 1.9.1.

Визуальный язык — **Engineering Minimalism**: графит/бумага, hairline-границы, Geist Mono
для метаданных, сигнальный cyan, blueprint-сетка; ASCII-орб и ASCII-раскрытие текста.
Мобильный PWA-слой: `safe-area-inset-*` во всех зонах, `visualViewport`-хук для клавиатуры,
16px-поля без iOS-зума, запрет нативного зума iPhone (`maximum-scale=1`,
`user-scalable=no`, `touch-action: manipulation`, блокировка gesture/pinch-событий в
`useNativeZoomLock`), touch-таргеты 44px, `default` статус-бар, splash screens,
manifest shortcuts/screenshots/launch_handler, аудиосессия и Wake Lock в голосовом режиме.
Чек-лист и самопроверка — `docs/PWA_MOBILE_CHECKLIST.md`.

После входа открывается полноэкранный экран диалога: лента сообщений по центру, композер
с кнопкой голоса, кнопка бургера слева и компактная панель настроек/темы справа. Бургер
сдвигает рабочее пространство вправо с закруглением и открывает боковое меню: разделы
(Диалог, Голос, Настройки, Команды), переключатель темы, список задач с активной задачей
и выход. Выбор задачи открывает экран активной задачи с морфинг-переходом. Кнопка голоса
плавно разворачивает из центра полноэкранный ASCII ORB с состояниями и управлением
сессией; закрытие возвращает диалог. Командная палитра — `⌘K` / `Ctrl+K`.

Свой код — тонкий слой: экран входа, композиция рабочего пространства, CSS-токены темы,
PWA-обвязка и HTTP-клиент к бэкенду. Транспорт, состояние соединения, аудио, визуализатор,
транскрипт и тема — из Pipecat; поведения фокуса/клавиатуры/ARIA/попапов — из UI SDK.

## Стек и детерминированность

- Node **24.21.0** (`.node-version`, `engines`), npm 11, `engine-strict=true`.
- Все версии в `package.json` зафиксированы точно (без `^`), `package-lock.json` в репозитории.
- Установка: `npm ci`; сборка: `npm run build` (`tsc -b && vite build`).
- Шрифты `@fontsource-variable/geist` и `geist-mono` лежат в бандле — внешних CDN
  и сетевых запросов в рантайме нет.
- Тема — один файл `src/theme.css` с CSS-переменными Voice UI Kit и UI SDK (`--ui-*`
  маппятся на наши `--color-*`); `@ui-sdk/core/layer.css` и `web.css` подключены в `theme.css`.
  Переключатель — `ThemeMenu` и команды темы в палитре.
- Собственный UI-кит `src/components/ui` — единственный слой визуальных компонентов:
  `Button`/`IconButton`, `Card`, `Badge`/`StatusDot`, `Field`/`Input`/`Textarea`,
  `Select`, `Toggle`, `Tabs`, `Modal`, `Menu`, `EmptyState`, `LoadingState`/`ErrorState`,
  `Spinner`, `SectionLabel`/`Divider`. Все варианты и размеры — в `ui/presets.ts` на
  CSS-токенах; бизнес-компоненты не собирают классы кнопок/полей вручную.
- UI SDK используется как слой поведений: `Dialog`/`Field`/`Select`/`Input` в модалках,
  `ToggleGroup` в фильтрах и теме, `Tabs` в боковом меню, `Menu` в выборе темы,
  `Command` в палитре, `Button`/`Textarea` в композере.
- Вся логика вынесена в хуки `src/hooks` (`useAuth`, `useAssistantData`,
  `useAssistantActions`, `useAssistantNavigation`, `useComposer`, `useFormCard`,
  `useChatAutoScroll`, `useSettingsController`, `useVoiceSession`, `useOrbSignal`,
  `useWakeLock`, `useNativeZoomLock`, `usePwaNotifications` и др.), чистые функции — в `src/lib/utils`.
  Константы, конфиги, тексты и пресеты живут отдельно в `src/config/*`.
- Единый центр уведомлений (`NotificationCenter` + стор `lib/notifications.ts`):
  PWA/сеть/сервис/задачи/настройки показываются в одном стеке сверху справа с
  Motion-анимацией; офлайн и доступное обновление — persistent-уведомления,
  остальные — временные с действиями («Повторить», «Открыть», «Обновить»).
- Motion: появление сообщений и карточек, морфинг диалога и активной задачи,
  появление ASCII ORB из центра, слайд рабочего пространства за боковым меню,
  `MotionConfig reducedMotion="user"`.
- Голосовой режим использует **ASCII ORB** на WebGL2 (`AsciiOrb`): шейдер с атласом
  глифов Geist Mono, состояниями `idle/connecting/listening/thinking/speaking/error`,
  реакцией на `ClientUserAudioLevel`/`ClientBotAudioLevel`; пауза вне экрана, DPR ≤ 2,
  статичный кадр при `prefers-reduced-motion`. Ответы ассистента появляются через
  `AsciiReveal` (декодирование из ASCII-шума).
- Состояние авторизации — явная машина состояний (`loading / authenticated /
  unauthenticated / error`), состояние соединения — `usePipecatConnectionState`.
- PWA: Workbox precache только статики, `skipWaiting: false`, `clientsClaim: false`,
  обновление применяется кнопкой в уведомлении (не посреди разговора); `/api`, `/healthz`
  и `/ws` не кешируются и не перехватываются service worker'ом. Баннер «готово к офлайну»
  не показывается — приложение требует сеть.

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
Рабочее пространство опрашивает `/api/chat` и `/api/tasks` (интервал 2 с, пауза при
скрытой вкладке) и показывает уведомление о завершившейся фоновой задаче с действием «Открыть».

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
src/App.tsx                авторизация, lazy-загрузка рабочего пространства
src/lib/api.ts             типизированные fetch-обёртки всего HTTP API бэкенда
src/config/               константы, тексты, пресеты и настройки по домену
                           (app, navigation, commands, chat, tasks, forms, settings,
                           voice, ascii, orb, notifications, viewport, auth)
src/hooks/                хуки логики: auth, данные/действия/навигация workspace,
                           композер, формы, автоскролл, настройки, голос, PWA
src/lib/utils/            чистые утилиты: cn, errors, format, forms, settings, ascii,
                           audio, url, workspace (без дублей)
src/lib/notifications.ts  стор единого центра уведомлений
src/components/ui/        полный UI-кит: presets.ts + Button, IconButton, Card, Badge,
                           Field, Input, Select, Toggle, Tabs, Modal, Menu, EmptyState,
                           StateView, Spinner, SectionLabel, index
src/components/layout/    AppShell (сдвиг workspace + scrim), WorkspaceHeader
src/components/LoginScreen.tsx   вход по коду (хук useLoginForm + UI-кит)
src/components/AssistantApp.tsx  рабочее пространство: шапка, бургер, диалог/задача,
                                 полноэкранный голос, палитра, настройки, опрос
src/components/Sidebar.tsx      боковое меню: Tabs «Разделы/Задачи», тема, задачи, выход
src/components/NotificationCenter.tsx  стек уведомлений (Motion, PWA/сеть/сервис/задачи)
src/components/voice/VoiceControl.tsx  голосовой режим (PipecatAppBase + useVoiceSession)
src/components/voice/VoiceMode.tsx     микрокомпоненты сцены: ORB, статус, транскрипт, контролы
src/components/voice/AsciiOrb.tsx      WebGL2 ASCII-орб (шейдеры в config/orb.ts)
src/components/chat/             ChatPanel, ChatMessageList, AsciiReveal, FormCard,
                                 FormFieldControl, PermissionCard, TasksPanel, ActiveTaskView
src/components/CommandPalette.tsx      командная палитра (UI SDK Command + общий Modal)
src/components/SettingsDialog.tsx модалка настроек голоса (useSettingsController + UI-кит)
src/components/ThemeMenu.tsx     выбор темы (UI SDK Menu + пресеты UI-кита)
src/components/PwaStatus.tsx     мост сети/PWA/обновлений в NotificationCenter
public/splash/                  iOS apple-touch-startup-image (светлая/тёмная тема)
public/screenshots/             screenshots для manifest install UI
src/theme.css              токены Voice UI Kit, UI SDK и семантические токены + Tailwind 4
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
