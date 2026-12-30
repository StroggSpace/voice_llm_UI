import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { useTheme } from "@pipecat-ai/voice-ui-kit";
import { SIDEBAR_COPY, THEME_OPTIONS, type ThemePreference } from "../config/navigation";
import { cn } from "../lib/utils/cn";
import {
  BUTTON_BASE,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  MENU_ITEM_ACTIVE_CLASS,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "./ui";

/** Выбор темы оформления: компактная кнопка + меню на UI SDK. */
export function ThemeMenu() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const ThemeIcon = isDark ? MoonIcon : SunIcon;

  return (
    <Menu
      onAction={(value: string) => {
        const option = THEME_OPTIONS.find((item) => item.value === value);
        if (option) setTheme(option.value as ThemePreference);
      }}
    >
      <MenuTrigger
        aria-label={SIDEBAR_COPY.themeAriaLabel}
        title={SIDEBAR_COPY.themeAriaLabel}
        className={cn(
          BUTTON_BASE,
          BUTTON_SIZES.icon,
          BUTTON_VARIANTS.ghost,
        )}
      >
        <ThemeIcon className="size-[18px]" aria-hidden="true" />
      </MenuTrigger>
      <MenuContent align="end">
        {THEME_OPTIONS.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            className={theme === option.value ? MENU_ITEM_ACTIVE_CLASS : undefined}
          >
            {option.label}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
