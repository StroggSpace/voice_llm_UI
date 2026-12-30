import {
  ArrowRightOnRectangleIcon,
  ChatBubbleLeftRightIcon,
  CommandLineIcon,
  Cog6ToothIcon,
  ComputerDesktopIcon,
  MicrophoneIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import type { IconComponent } from "./types";

export type NavigationId = "chat" | "voice" | "settings" | "commands";
export type ThemePreference = "light" | "dark" | "system";
export type WorkspaceView = "chat" | "task" | "voice";
export type SidebarTab = "menu" | "tasks";

export interface NavigationItem {
  id: NavigationId;
  label: string;
  icon: IconComponent;
  shortcut?: string;
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  { id: "chat", label: "Диалог", icon: ChatBubbleLeftRightIcon },
  { id: "voice", label: "Голос", icon: MicrophoneIcon },
  { id: "settings", label: "Настройки", icon: Cog6ToothIcon },
  { id: "commands", label: "Команды", icon: CommandLineIcon, shortcut: "⌘K" },
];

export interface ThemeOption {
  value: ThemePreference;
  label: string;
  longLabel: string;
  icon: IconComponent;
}

export const THEME_OPTIONS: ThemeOption[] = [
  { value: "light", label: "Светлая", longLabel: "Тема: светлая", icon: SunIcon },
  { value: "dark", label: "Тёмная", longLabel: "Тема: тёмная", icon: MoonIcon },
  { value: "system", label: "Авто", longLabel: "Тема: системная", icon: ComputerDesktopIcon },
];

export const HOTKEYS = {
  commandPalette: "k",
  settings: ",",
} as const;

export const LOGOUT_ITEM = {
  label: "Выйти",
  icon: ArrowRightOnRectangleIcon,
} as const;

export const SIDEBAR_COPY = {
  ariaLabel: "Меню ассистента",
  navAriaLabel: "Основное меню",
  themeLabel: "Тема",
  themeAriaLabel: "Тема оформления",
  menuTab: "Разделы",
  tasksTab: "Задачи",
  close: "Закрыть меню",
} as const;

export const SIDEBAR_TABS: { value: SidebarTab; label: string }[] = [
  { value: "menu", label: SIDEBAR_COPY.menuTab },
  { value: "tasks", label: SIDEBAR_COPY.tasksTab },
];
