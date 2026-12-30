import { SHORTCUT_PARAMS } from "../../config/app";

export interface ShortcutParams {
  voice: boolean;
  tasks: boolean;
  settings: boolean;
}

/** Прочитать deep-link параметры PWA-ярлыков из query string. */
export function readInitialShortcut(): ShortcutParams {
  if (typeof window === "undefined") {
    return { voice: false, tasks: false, settings: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    voice: params.get(SHORTCUT_PARAMS.voice.key) === SHORTCUT_PARAMS.voice.value,
    tasks: params.get(SHORTCUT_PARAMS.tasks.key) === SHORTCUT_PARAMS.tasks.value,
    settings: params.get(SHORTCUT_PARAMS.settings.key) === SHORTCUT_PARAMS.settings.value,
  };
}

/** Убрать служебные query-параметры после применения ярлыка. */
export function clearShortcutParams(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  let changed = false;
  for (const param of Object.values(SHORTCUT_PARAMS)) {
    if (url.searchParams.has(param.key)) {
      url.searchParams.delete(param.key);
      changed = true;
    }
  }
  if (changed) {
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }
}
