import { useCallback } from "react";
import { useTheme } from "@pipecat-ai/voice-ui-kit";
import {
  THEME_OPTIONS,
  type ThemePreference,
} from "../config/navigation";

const THEME_ORDER: ThemePreference[] = ["light", "dark", "system"];

/** Циклическое переключение темы: светлая → тёмная → системная. */
export function useThemeCycle() {
  const { theme, setTheme } = useTheme();
  const current = THEME_ORDER.find((value) => value === theme) ?? "system";
  const option =
    THEME_OPTIONS.find((item) => item.value === current) ?? THEME_OPTIONS[2];
  const next = THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];

  const cycle = useCallback(() => setTheme(next), [setTheme, next]);

  return {
    label: option.longLabel,
    icon: option.icon,
    cycle,
  };
}
