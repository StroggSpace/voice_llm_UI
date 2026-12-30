# PWA Mobile Checklist (2026)

Проверка мобильного отображения и взаимодействия PWA на iOS/Android.

## HTML / meta / manifest

- [x] `viewport-fit=cover`, `interactive-widget=resizes-content`, нативный зум
  iPhone заблокирован: `minimum-scale=1.0, maximum-scale=1.0, user-scalable=no`
  (паттерн из `censora`: meta + CSS `touch-action` + gesture-события).
- [x] `theme-color` для светлой (`#f2f2ed`) и тёмной (`#090b0d`) темы.
- [x] `<meta name="color-scheme" content="light dark">`.
- [x] `apple-mobile-web-app-status-bar-style=default` (предсказуемо на iOS 26,
  без blur/сдвига safe-area как у `black-translucent`).
- [x] `mobile-web-app-capable` + legacy `apple-mobile-web-app-capable`,
  `apple-mobile-web-app-title`, `format-detection=telephone=no,address=no,email=no`.
- [x] `apple-touch-icon` 180×180, `icon-192/512` + `maskable` 512.
- [x] Manifest: `id`, `start_url`, `scope`, `display=standalone`,
  `display_override=[standalone, minimal-ui]`, `orientation=any`, `dir`, `lang`,
  `categories`, `background_color`/`theme_color`, `prefer_related_applications=false`.
- [x] `shortcuts`: «Голос» (`/?action=voice`), «Задачи» (`/?view=tasks`),
  «Настройки» (`/?settings=1`); query обрабатывается при старте и очищается из URL.
- [x] `launch_handler: { client_mode: "focus-existing" }`.
- [x] `screenshots` (narrow 780×1688, wide 2400×1378) для install UI.
- [x] iOS splash screens: 26 PNG (портрет/ландшафт, светлая/тёмная тема) +
  `apple-touch-startup-image` медиа-запросы.
- [x] Ранний inline-скрипт выставляет только тему до первого рендера (без классов
  и JS-детекта standalone).
- [x] Workbox precache не включает `splash/**` и `screenshots/**` (только статика приложения).
- [x] Баннер «готово к работе офлайн» убран (приложение требует сеть).

## Safe areas и layout

- [x] `.app-frame`: safe-area top/left/right + `12px` снизу; окно страницы остаётся
  скруглённой рамкой (`rounded-window`) со всех углов и доходит почти до нижнего края.
- [x] `safe-area-inset-bottom` применяется внутри `.app-window` как `padding-bottom` —
  контент не залезает под home indicator, а рамка окна остаётся у края экрана.
- [x] iOS standalone cold-start bug: WebKit отдаёт `innerHeight = screen.height -
  safe-area-inset-top`, поэтому `100dvh`/`100%` оставляют пустую полосу снизу высотой
  со статус-бар. В `@media (display-mode: standalone), (display-mode: fullscreen)`
  `html/body/#root` получают `height: 100vh` — это полная высота экрана; iOS
  разворачивает viewport на весь экран. В браузере остаётся `height: 100%`.
- [x] Корень приложения — `h-full` (100% от `html/body/#root`); окно заполняет
  полный экран и остаётся скруглённой рамкой.
- [x] Мобильный сайдбар (absolute поверх `.app-frame`) имеет собственные
  safe-area отступы `pt-safe-drawer` / `pb-safe-drawer` / `pl-safe-drawer`.
- [x] LoginScreen: safe padding сверху/снизу, кнопка темы учитывает верхний inset.
- [x] NotificationCenter позиционируется ниже safe-area сверху.
- [x] Модалок и поповеров нет; настройки — инлайн-страница на всю ширину,
  выбор голоса — кнопки-чипы в адаптивной сетке.
- [x] `html/body/#root` без прокрутки, `overscroll-behavior: none`; `body` не
  `position: fixed`; списки/скроллы — `overscroll-contain`.
- [x] Проверено: мобильные viewport 440×956, 390×844, 390×520 (редуцированная высота) —
  окно доходит до низа, нет горизонтального overflow, контент пересчитывает высоту штатно.

## Запрет нативного зума (iPhone / Safari)

- [x] `index.html`: `initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0,
  user-scalable=no` + `viewport-fit=cover`, `interactive-widget=resizes-content`.
- [x] `body { touch-action: manipulation; }`: обычный скролл работает, double-tap zoom
  убран; `pan-x pan-y` на `html/body` намеренно не ставим (ломает вложенный скролл).
- [x] `useNativeZoomLock()` (`src/hooks/useNativeZoomLock.ts`, константы в
  `config/viewport.ts`): `preventDefault()` на `gesturestart`/`gesturechange`/`gestureend`
  и мультитач-`touchmove` (≥2 касаний); одно-пальцевый скролл не затрагивается.
- [x] Все текстовые `input`, `textarea`, `select` получают `font-size: 16px`
  (включая landscape на coarse pointer — через `!important`), поэтому iOS не зумит
  страницу при фокусе на поле.
- [x] Проверено в Chrome DevTools: synthetic `gesturestart` отменяется
  (`defaultPrevented=true`), мультитач-`touchmove` отменяется, одиночный — нет;
  `body` computed `touch-action: manipulation`; `input`/`textarea` computed 16px.

## Клавиатура и ввод

- [x] `interactive-widget=resizes-content` оставлен в viewport meta, но iOS/WebKit его
  не реализует (WebKit #259770): клавиатура уменьшает `visualViewport`, а layout
  viewport остаётся полным, из-за чего iOS панорамирует страницу и окно прыгает.
- [x] `useIOSKeyboardViewport` (только iOS) решает две причины прыжков:
  1. **Pre-lift до focus**: на `mousedown` (Safari запускает проверку видимости до
     `focus`) корень заранее сжимается до последней известной высоты над клавиатурой
     (первый раз — ~48% экрана), поэтому Safari видит инпут уже выше будущей
     клавиатуры и не скроллит страницу. Если клавиатура не появилась (hardware
     keyboard), через 1с pre-lift снимается.
  2. **Синхронизация с visualViewport**: при реальном уменьшении `visualViewport`
     (порог 80px от `innerHeight` или 140px/15% от `screen.height`) выставляется
     `--app-height = visualViewport.height` и `data-keyboard-open=true`; при
     закрытии возвращается CSS-fallback (`100%` в браузере, `100vh` в standalone).
- [x] Scroll-lock страницы: `window.scrollTo`, `scrollingElement`, `html`, `body`
  сбрасываются на `mousedown`, `focusin/focusout`, `window scroll` и
  `visualViewport.scroll` только пока клавиатура активна; внутренний скролл чата не
  затрагивается. `data-keyboard-open` убирает лишний `safe-area-inset-bottom` у
  `.app-window`, чтобы не было полосы над клавиатурой.
- [x] `html/body/#root` — `height: var(--app-height, 100%)`, в
  `display-mode: standalone/fullscreen` fallback `100vh`; корень приложения `h-full`.
  Окно остаётся на месте над клавиатурой, без панорамирования и пустых полос.
- [x] Все поля на мобильных имеют вычисленный `font-size: 16px` (нет авто-зума Safari):
  проверены textarea чата, inputs и select-trigger настроек, включая landscape/coarse.
- [x] UI SDK: `--ui-font-size: 1rem` на мобильных/coarse pointer.
- [x] `textarea` чата: `enterKeyHint="send"`, управляемая высота, кнопка отправки 44px.
- [ ] Финальная проверка реальной клавиатуры на iPhone (включая landscape) — нужен девайс.

## Touch / взаимодействие

- [x] Основные touch-таргеты ≥44px: кнопки шапки (44×44), пункты бокового меню (48px),
  поля и кнопки выбора голоса (44px), опции форм (min-height 44px), кнопки действий
  (min-height 44px), фильтры задач (44px), закрытие уведомлений (44px).
- [x] `touch-action: manipulation`, прозрачный tap-highlight, `user-select:none` и
  `-webkit-touch-callout:none` на кнопках; текст сообщений остаётся выделяемым.
- [x] `img/svg` без drag; `-webkit-text-size-adjust: 100%`.
- [x] `overscroll-behavior` на html/body/скроллах.
- [x] `prefers-reduced-motion` учтён в MotionConfig, AsciiReveal, AsciiOrb и view-transitions.
- [ ] Проверка касаний/скролла на реальном iPhone — нужен девайс.

## iPhone / PWA особенности

- [x] `navigator.audioSession.type = "play-and-record"` при подключении (если API доступен),
  возврат в `auto` при отключении/ошибке.
- [x] Screen Wake Lock на время активной голосовой сессии (если API доступен) с
  перезапросом при возврате вкладки.
- [x] Микрофон запрашивается только по жесту (ConnectButton), AudioContext стартует в жесте.
- [x] iOS splash screens и apple-touch-icon.
- [ ] Проверка статус-бара iOS 26, safe-area в портрете/ландшафте, жестов и аудиомаршрута
  на реальном устройстве.

## Самопроверка (автоматическая/эмуляция)

- `npm run lint` — OK.
- `npm run typecheck` — OK.
- `npm run build` — OK; manifest и SW пересобраны; splash/screenshots исключены из precache.
- Chrome DevTools mobile emulation:
  - `--app-height` задаётся только на время клавиатуры (iOS), в покое работает
    CSS-fallback `100%` / `100vh` в standalone;
  - inputs: `font-size: 16px`, высота 44px;
  - окно на мобильном: скруглённая рамка, bottom = `innerHeight - 12`; сайдбар сдвигает окно на `min(74vw, 20rem)`;
  - пункты бокового меню: 48px; кнопки шапки: 44px;
  - `scrollWidth === innerWidth` (нет горизонтального overflow);
  - shortcut `/?action=voice` открывает Voice Console и очищает query.
