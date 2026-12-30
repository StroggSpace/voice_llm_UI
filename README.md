# voice_llm_UI

PWA-клиент голосового ассистента: **React 19 + Vite 8 + TypeScript 6 + Tailwind 4**,
**Heroicons React 2.2.0** (единственный источник иконок, инлайн-SVG в коде нет),
**Motion 15.0.4** (`motion/react` — layout/enter/exit-анимации, reduced-motion),
собственный UI-кит на нативных элементах и официальные рельсы Pipecat —
**Voice UI Kit 0.14.2**, `@pipecat-ai/client-js` 1.20.0, `@pipecat-ai/client-react` 1.13.0,
`@pipecat-ai/websocket-transport` 1.9.1. UI SDK (`@ui-sdk/*`) из проекта удалён.

Визуальный язык — **Engineering Minimalism**: графит/бумага, hairline-границы, Geist Mono
для метаданных, сигнальный cyan, blueprint-сетка; ASCII-орб и ASCII-раскрытие текста.
Мобильный PWA-слой: `.app-frame` учитывает safe-area сверху/по бокам и даёт 12px
снизу, окно остаётся скруглённой рамкой с `safe-area-inset-bottom` внутри `.app-window`
(плюс отступы у сайдбара/входа/уведомлений), высота — `100%` в браузере и `100vh`
в `display-mode: standalone/fullscreen` (лечит iOS cold-start viewport, WebKit #237961),
без JS-хуков. Клавиатура и запрет зума задаются одним viewport meta в `index.html`
(`maximum-scale=1`, `user-scalable=no`, `viewport-fit=cover`,
`interactive-widget=resizes-content`), плюс `touch-action: manipulation` и
16px-поля без iOS-зума; никаких visualViewport/gesture-хуков и `--app-height` нет.
Touch-таргеты 44px, `default` статус-бар, splash screens,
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

Свой код — тонкий слой: экран входа, композиция рабочего пространства, собственные
UI-компоненты и theme-provider, CSS-токены, PWA-обвязка и HTTP-клиент к бэкенду.
Транспорт, состояние соединения, аудио и транскрипт голоса — из Pipecat/Voice UI Kit;
голосовая страница и её тяжёлый стек грузятся лениво только при открытии «Голос».

## Стек и детерминированность

- Node **24.21.0** (`.node-version`, `engines`), npm 11, `engine-strict=true`.
- Все версии в `package.json` зафиксированы точно (без `^`), `package-lock.json` в репозитории.
- Установка: `npm ci`; сборка: `npm run build` (`tsc -b && vite build`).
- Шрифты Geist / Geist Mono: только кириллица и латиница, 4 woff2 в
  `src/assets/fonts/` (подключены `@font-face` в `theme.css`) — без `@fontsource`
  пакетов, внешних CDN и лишних subset'ов в precache.
- Тема — `ThemeProvider` + `useTheme` (`src/components/ThemeProvider.tsx`,
  `src/theme/theme-context.ts`) и один `src/theme.css` с CSS-токенами и переменными
  Voice UI Kit; `@ui-sdk/*` CSS не подключается. Единая органическая шкала:
  радиусы `badge → control → card → window → composer` (`--radius-*`), размеры
  контролов/иконок/сайдбара (`--spacing-control*`, `--spacing-icon*`, `--spacing-sidebar*`). Переключатель — круглая кнопка
  `ThemeCycleButton` (хук `useThemeCycle`) в сайдбаре и на входе.
- Собственный UI-кит `src/components/ui` — единственный слой визуальных компонентов:
  `Button`/`IconButton`, `Card`, `Badge`, `Field`/`Input`/`Textarea`,
  `Toggle`, `EmptyState`, `LoadingState`/`ErrorState`, `Screen`,
  `Spinner`, `SectionLabel`. Всё на нативных `button`/`input`/`textarea`/ARIA без
  сторонних UI-библиотек; варианты и размеры — в `ui/presets.ts` на CSS-токенах.
  Модалок и поповеров нет; настройки — инлайн-форма с кнопками выбора голоса.
  Произвольные значения Tailwind не используются — доп. ступени шрифта, tracking,
  радиусы и safe-area утилиты описаны в `theme.css` (`@theme` / `@utility`).
- Вся логика вынесена в хуки `src/hooks` (`useAuth`, `useAssistantData`,
  `useAssistantActions`, `useAssistantNavigation`, `useComposer`, `useFormCard`,
  `useChatAutoScroll`, `useSettingsController`, `useVoiceSession`, `useOrbSignal`,
  `useWakeLock`, `usePwaNotifications`, `useTheme` и др.), чистые функции — в `src/lib/utils`.
  Константы, конфиги, тексты и пресеты живут отдельно в `src/config/*`.
- Единый центр уведомлений (`NotificationCenter` + стор `lib/notifications.ts`):
  PWA/сеть/сервис/задачи/настройки показываются в одном стеке сверху справа с
  Motion-анимацией; офлайн и доступное обновление — persistent-уведомления,
  остальные — временные с действиями («Повторить», «Открыть», «Обновить»).
- Motion: все пресеты (переходы, variants страниц, шторки, уведомлений, орба)
  собраны в `src/config/motion.ts`; появление сообщений и карточек, смена страниц
  и активной задачи, слайд мобильной шторки, `MotionConfig reducedMotion="user"`.
- Голосовой режим использует **ASCII ORB** на WebGL2 (`AsciiOrb`): плотная сетка
  (52 ячейки, 5–9px) и расширенный атлас из 23 глифов Geist Mono — органическое облако
  с ярким кольцом, тёмным ядром и цветным потоком violet → blue → cyan. Состояния
  `idle/connecting/listening/thinking/speaking/error` плавно перетекают друг в друга
  за 0.9с (интерполяция параметров шейдера), есть реакция на
  `ClientUserAudioLevel`/`ClientBotAudioLevel`; пауза вне экрана, DPR ≤ 2,
  статичный кадр при `prefers-reduced-motion`. Ответы ассистента появляются через
  `AsciiReveal` (декодирование из ASCII-шума).
- Состояние авторизации — явная машина состояний (`loading / authenticated /
  unauthenticated / error`), состояние соединения — `usePipecatConnectionState`.
- PWA: Workbox precache только статики, `skipWaiting: false`, `clientsClaim: false`,
  обновление применяется кнопкой в уведомлении (не посреди разговора); `/api`, `/healthz`
  и `/ws` не кешируются и не перехватываются service worker'ом. Баннер «готово к офлайну»
  не показывается — приложение требует сеть. Голосовая страница (`VoicePage`) — отдельный
  lazy-чанк (Pipecat + Voice UI Kit + WebSocket transport), не входит в стартовый JS.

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
src/main.tsx               токены, ThemeProvider, StrictMode
src/App.tsx                авторизация, lazy-загрузка рабочего пространства
src/components/ThemeProvider.tsx  тема: localStorage, системная тема, класс на <html>
src/theme/theme-context.ts       контекст и типы темы
src/assets/fonts/          4 woff2 (Geist/Geist Mono, кириллица + латиница)
src/lib/api.ts             типизированные fetch-обёртки всего HTTP API бэкенда
src/config/               константы, тексты, пресеты и настройки по домену
                           (app, navigation, motion, chat, tasks, forms, settings,
                           voice, ascii, orb, notifications, viewport, auth)
src/hooks/                хуки логики: auth, данные/действия/навигация workspace,
                           композер, формы, автоскролл, настройки, голос, PWA
src/lib/utils/            чистые утилиты: cn, errors, format, forms, settings, ascii,
                           audio, url, workspace (без дублей)
src/lib/notifications.ts  стор единого центра уведомлений
src/components/ui/        полный UI-кит на нативных элементах: presets.ts + Button,
                           IconButton, Card, Badge, Field, Input, Toggle, EmptyState,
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
src/theme.css              @font-face, токены приложения и Voice UI Kit + Tailwind 4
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
