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
Мобильный PWA-слой: `.app-frame` учитывает safe-area сверху/по бокам и даёт 12px
снизу, окно остаётся скруглённой рамкой с `safe-area-inset-bottom` внутри `.app-window`
(плюс отступы у сайдбара/входа/уведомлений), высота корня — `100%`, а в
`display-mode: standalone/fullscreen` — `100vh` (лечит iOS-квирк холодного старта,
когда `100dvh`/`100%` короче экрана на safe-area сверху), клавиатура — viewport meta
(`interactive-widget=resizes-content`) + `useIOSKeyboardViewport` (iOS игнорирует
`interactive-widget`, WebKit #259770: хук на время клавиатуры синхронизирует
`--app-height` с `visualViewport.height` и удерживает scroll страницы в 0, не трогая
скролл чата), 16px-поля без iOS-зума, запрет нативного зума iPhone (`maximum-scale=1`,
`user-scalable=no`, `touch-action: manipulation`, блокировка gesture/pinch-событий в
`useNativeZoomLock`), touch-таргеты 44px, `default` статус-бар, splash screens,
manifest shortcuts/screenshots/launch_handler, аудиосессия и Wake Lock в голосовом режиме.
Чек-лист и самопроверка — `docs/PWA_MOBILE_CHECKLIST.md`.

Диалогов, модалок, поповеров и командной палитры нет: всё работает как страницы в одном
окне. Подложка (фон + сайдбар) — единый тёмный композит, окно страницы — отдельная более
светлая поверхность с собственной компактной шапкой (кнопка меню/сворачивания
и название страницы). Сайдбар: сверху только лого + название `Voice_LLM`, ниже
пункты «Чат», «Голос», «Задачи», «Настройки», внизу две круглые кнопки по краям
(`justify-between`) — переключение темы по клику (светлая → тёмная → системная) и выход.
На десктопе сайдбар сворачивается в иконочный рейл кнопкой в шапке окна. На мобильном
окно лежит в скруглённой рамке: сверху/по бокам safe-area + отступ, снизу 12px до края,
а home-indicator safe-area учтён внутри окна; кнопка меню открывает сайдбар, окно
сдвигается вправо на ширину меню `min(74vw, 20rem)`, оставляя видимой заметную полосу
с контентом. Чат — только текстовый композер на всю ширину окна (микрофон не дублируется,
голос — отдельная страница в сайдбаре). Страница задач показывает список с фильтрами,
выбор задачи открывает экран активной задачи. Настройки — инлайн-страница без карточки
и выпадающих списков: выбор голоса кнопками-чипами, поля и кнопки тянутся на всю ширину
адаптивной сеткой. Голос — отдельная страница с ASCII ORB, состояниями и управлением
сессией.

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
  Переключатель — круглая кнопка `ThemeCycleButton` (хук `useThemeCycle`) в сайдбаре и на входе.
- Собственный UI-кит `src/components/ui` — единственный слой визуальных компонентов:
  `Button`/`IconButton`, `Card`, `Badge`, `Field`/`Input`/`Textarea`,
  `Toggle`, `EmptyState`, `LoadingState`/`ErrorState`, `Screen`,
  `Spinner`, `SectionLabel`/`Divider`. Все варианты и размеры — в `ui/presets.ts` на
  CSS-токенах; бизнес-компоненты не собирают классы кнопок/полей вручную.
  Модалок и поповеров нет; настройки — инлайн-форма с кнопками выбора голоса.
  Произвольные значения Tailwind не используются — доп. ступени шрифта, tracking,
  радиусы и safe-area утилиты описаны в `theme.css` (`@theme` / `@utility`).
- UI SDK используется как слой поведений: `Field`/`Input` в настройках,
  `ToggleGroup` в фильтрах задач, `Button`/`Textarea` в композере и навигации.
- Вся логика вынесена в хуки `src/hooks` (`useAuth`, `useAssistantData`,
  `useAssistantActions`, `useAssistantNavigation`, `useComposer`, `useFormCard`,
  `useChatAutoScroll`, `useSettingsController`, `useVoiceSession`, `useOrbSignal`,
  `useWakeLock`, `useNativeZoomLock`, `useIOSKeyboardViewport`, `usePwaNotifications`
  и др.), чистые функции — в `src/lib/utils`.
  Константы, конфиги, тексты и пресеты живут отдельно в `src/config/*`.
- Единый центр уведомлений (`NotificationCenter` + стор `lib/notifications.ts`):
  PWA/сеть/сервис/задачи/настройки показываются в одном стеке сверху справа с
  Motion-анимацией; офлайн и доступное обновление — persistent-уведомления,
  остальные — временные с действиями («Повторить», «Открыть», «Обновить»).
- Motion: все пресеты (переходы, variants страниц, шторки, уведомлений, орба)
  собраны в `src/config/motion.ts`; появление сообщений и карточек, смена страниц
  и активной задачи, слайд мобильной шторки, `MotionConfig reducedMotion="user"`.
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
                           (app, navigation, motion, chat, tasks, forms, settings,
                           voice, ascii, orb, notifications, viewport, auth)
src/hooks/                хуки логики: auth, данные/действия/навигация workspace,
                           композер, формы, автоскролл, настройки, голос, PWA
src/lib/utils/            чистые утилиты: cn, errors, format, forms, settings, ascii,
                           audio, url, workspace (без дублей)
src/lib/notifications.ts  стор единого центра уведомлений
src/components/ui/        полный UI-кит: presets.ts + Button, IconButton, Card, Badge,
                           Field, Input, Toggle, EmptyState,
                           StateView, Spinner, SectionLabel, Screen, index
src/components/layout/    AppShell (сайдбар, окно с шапкой и заголовком, push-меню)
src/components/LoginScreen.tsx   вход по коду (хук useLoginForm + UI-кит)
src/components/AssistantApp.tsx  рабочее пространство: сайдбар, переключение страниц
                                 (Motion), опрос данных
src/components/Sidebar.tsx      лого/название, меню страниц, тема и выход (свёртка в рейл)
src/components/ThemeCycleButton.tsx  круглая кнопка циклической смены темы
src/components/NotificationCenter.tsx  стек уведомлений (Motion, PWA/сеть/сервис/задачи)
src/components/pages/            ChatPage, VoicePage, TasksPage, SettingsPage
src/components/voice/VoiceMode.tsx     сцена голоса: ORB, статус, транскрипт, контролы
src/components/voice/AsciiOrb.tsx      WebGL2 ASCII-орб (шейдеры в config/orb.ts)
src/components/chat/             ChatMessageList, AsciiReveal, FormCard,
                                 FormFieldControl, PermissionCard
src/components/tasks/            TasksPanel, ActiveTaskView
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
