import { THEME_OPTIONS } from "./navigation";

export type CommandId =
  | "chat"
  | "tasks"
  | "voice"
  | "settings"
  | "theme-light"
  | "theme-dark"
  | "theme-system"
  | "logout";

export interface CommandGroup {
  id: string;
  label: string;
  items: { id: CommandId; label: string; shortcut?: string; destructive?: boolean }[];
}

export const COMMAND_GROUPS: CommandGroup[] = [
  {
    id: "navigation",
    label: "Навигация",
    items: [
      { id: "chat", label: "Перейти к чату" },
      { id: "tasks", label: "Открыть задачи" },
      { id: "voice", label: "Голосовой диалог" },
      { id: "settings", label: "Настройки голоса", shortcut: "mod+," },
    ],
  },
  {
    id: "appearance",
    label: "Оформление",
    items: THEME_OPTIONS.map((option) => ({
      id: `theme-${option.value}` as CommandId,
      label: option.longLabel,
    })),
  },
];

export const COMMAND_LOGOUT_ITEM = {
  id: "logout" as const,
  label: "Выйти",
  destructive: true,
};

export const COMMAND_COPY = {
  title: "Команды",
  description: "Быстрый переход по разделам и действия ассистента",
  searchLabel: "Поиск команд",
  searchPlaceholder: "Команда или действие…",
  empty: "Ничего не найдено",
  hints: "↑ ↓ — выбрать · Enter — выполнить · Esc — закрыть",
} as const;
