import { useCallback } from "react";
import {
  THEME_OPTIONS,
  type ThemePreference,
} from "../config/navigation";
import { useTheme } from "./useTheme";

/** Циклическое переключение темы: светлая → тёмная → системная. */
export function useThemeCycle() {
  const { theme, setTheme } = useTheme();
  const currentIndex = Math.max(
    0,
    THEME_OPTIONS.findIndex((item) => item.value === theme),
  );
  const option = THEME_OPTIONS[currentIndex] ?? THEME_OPTIONS[0];
  const next: ThemePreference =
    THEME_OPTIONS[(currentIndex + 1) % THEME_OPTIONS.length]?.value ?? "system";

  const cycle = useCallback(() => setTheme(next), [setTheme, next]);

  return {
    label: option.longLabel,
    icon: option.icon,
    cycle,
  };
}
