import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@ui-sdk/react/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog";

export interface CommandActions {
  onChat: () => void;
  onTasks: () => void;
  onOpenVoice: () => void;
  onOpenSettings: () => void;
  onTheme: (theme: "light" | "dark" | "system") => void;
  onLogout: () => void | Promise<void>;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: CommandActions;
}

const NAVIGATION_ITEMS = [
  { value: "chat", label: "Перейти к чату" },
  { value: "tasks", label: "Открыть задачи" },
  { value: "voice", label: "Голосовой диалог" },
  { value: "settings", label: "Настройки голоса", shortcut: "mod+," },
];

const THEME_ITEMS = [
  { value: "theme-light", label: "Тема: светлая" },
  { value: "theme-dark", label: "Тема: тёмная" },
  { value: "theme-system", label: "Тема: системная" },
];

export function CommandPalette({ open, onOpenChange, actions }: CommandPaletteProps) {
  const run = (value: string) => {
    onOpenChange(false);
    switch (value) {
      case "chat":
        actions.onChat();
        break;
      case "tasks":
        actions.onTasks();
        break;
      case "voice":
        actions.onOpenVoice();
        break;
      case "settings":
        actions.onOpenSettings();
        break;
      case "theme-light":
        actions.onTheme("light");
        break;
      case "theme-dark":
        actions.onTheme("dark");
        break;
      case "theme-system":
        actions.onTheme("system");
        break;
      case "logout":
        void actions.onLogout();
        break;
      default:
        break;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop />
      <DialogContent className="max-h-[calc(var(--app-height,100dvh)-2rem)] w-[min(32rem,calc(100%-2rem))] gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Команды</DialogTitle>
        <DialogDescription className="sr-only">
          Быстрый переход по разделам и действия ассистента
        </DialogDescription>
        <Command autoHighlight loop onAction={run}>
          <div className="flex items-center gap-2 border-b border-border px-3">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-muted-foreground"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <CommandInput
              aria-label="Поиск команд"
              placeholder="Команда или действие…"
              className="h-12 w-full border-0 bg-transparent px-0 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 sm:text-sm"
            />
          </div>
          <CommandEmpty className="p-4 text-center text-sm text-muted-foreground">
            Ничего не найдено
          </CommandEmpty>
          <CommandList className="max-h-80 overflow-y-auto p-1.5">
            <CommandGroup>
              <CommandGroupLabel className="px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Навигация
              </CommandGroupLabel>
              {NAVIGATION_ITEMS.map((item) => (
                <CommandItem
                  key={item.value}
                  value={item.value}
                  shortcut={item.shortcut}
                  className="flex min-h-11 cursor-pointer items-center rounded-lg px-2.5 py-2 text-sm text-foreground data-highlighted:bg-secondary"
                >
                  <span>{item.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator className="my-1 h-px bg-border" />
            <CommandGroup>
              <CommandGroupLabel className="px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Оформление
              </CommandGroupLabel>
              {THEME_ITEMS.map((item) => (
                <CommandItem
                  key={item.value}
                  value={item.value}
                  className="flex min-h-11 cursor-pointer items-center rounded-lg px-2.5 py-2 text-sm text-foreground data-highlighted:bg-secondary"
                >
                  <span>{item.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator className="my-1 h-px bg-border" />
            <CommandGroup>
              <CommandItem
                value="logout"
                className="flex min-h-11 cursor-pointer items-center rounded-lg px-2.5 py-2 text-sm text-red-600 data-highlighted:bg-secondary dark:text-red-400"
              >
                <span>Выйти</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
        <div className="border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
          ↑ ↓ — выбрать · Enter — выполнить · Esc — закрыть
        </div>
      </DialogContent>
    </Dialog>
  );
}
