import {
  ArrowRightOnRectangleIcon,
  ChatBubbleLeftRightIcon,
  Cog6ToothIcon,
  ComputerDesktopIcon,
  MicrophoneIcon,
  MoonIcon,
  QueueListIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import type { IconComponent } from "./types";

export type AppPage = "chat" | "voice" | "tasks" | "settings";
export type ThemePreference = "light" | "dark" | "system";

export interface NavigationItem {
  id: AppPage;
  label: string;
  title: string;
  icon: IconComponent;
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  { id: "chat", label: "Чат", title: "Чат", icon: ChatBubbleLeftRightIcon },
  { id: "voice", label: "Голос", title: "Голос", icon: MicrophoneIcon },
  { id: "tasks", label: "Задачи", title: "Задачи", icon: QueueListIcon },
  { id: "settings", label: "Настройки", title: "Настройки", icon: Cog6ToothIcon },
];

export function getPageTitle(page: AppPage): string {
  return NAVIGATION_ITEMS.find((item) => item.id === page)?.title ?? "";
}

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
  settings: ",",
} as const;

export const LOGOUT_ITEM = {
  label: "Выйти",
  icon: ArrowRightOnRectangleIcon,
} as const;

export const SIDEBAR_COPY = {
  ariaLabel: "Меню ассистента",
  navAriaLabel: "Основное меню",
  close: "Закрыть меню",
  collapse: "Свернуть меню",
  expand: "Развернуть меню",
} as const;
