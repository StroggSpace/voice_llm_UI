import { Fragment } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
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
  COMMAND_COPY,
  COMMAND_GROUPS,
  COMMAND_LOGOUT_ITEM,
  type CommandId,
} from "../config/commands";
import type { ThemePreference } from "../config/navigation";
import { cn } from "../lib/utils/cn";
import {
  COMMAND_GROUP_LABEL_CLASS,
  COMMAND_ITEM_CLASS,
  COMMAND_ITEM_DESTRUCTIVE_CLASS,
  Modal,
  ModalContent,
  ModalDescription,
  ModalTitle,
} from "./ui";

export interface CommandActions {
  onChat: () => void;
  onTasks: () => void;
  onOpenVoice: () => void;
  onOpenSettings: () => void;
  onTheme: (theme: ThemePreference) => void;
  onLogout: () => void | Promise<void>;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: CommandActions;
}

function executeCommand(value: string, actions: CommandActions): boolean {
  switch (value as CommandId) {
    case "chat":
      actions.onChat();
      return true;
    case "tasks":
      actions.onTasks();
      return true;
    case "voice":
      actions.onOpenVoice();
      return true;
    case "settings":
      actions.onOpenSettings();
      return true;
    case "theme-light":
      actions.onTheme("light");
      return true;
    case "theme-dark":
      actions.onTheme("dark");
      return true;
    case "theme-system":
      actions.onTheme("system");
      return true;
    case "logout":
      void actions.onLogout();
      return true;
    default:
      return false;
  }
}

function CommandSearchHeader() {
  return (
    <div className="flex items-center gap-2 border-b border-border px-3">
      <MagnifyingGlassIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <CommandInput
        aria-label={COMMAND_COPY.searchLabel}
        placeholder={COMMAND_COPY.searchPlaceholder}
        className="h-12 w-full border-0 bg-transparent px-0 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 sm:text-sm"
      />
    </div>
  );
}

function CommandGroupsList({
  onAction,
}: {
  onAction: (value: string) => void;
}) {
  return (
    <Command
      autoHighlight
      loop
      onAction={onAction}
      className="min-h-0 flex-1 border-0 bg-transparent p-0"
    >
      <CommandSearchHeader />
      <CommandEmpty className="p-4 text-center text-sm text-muted-foreground">
        {COMMAND_COPY.empty}
      </CommandEmpty>
      <CommandList className="max-h-80 overflow-y-auto p-1.5">
        {COMMAND_GROUPS.map((group, groupIndex) => (
          <Fragment key={group.id}>
            {groupIndex > 0 ? <CommandSeparator className="my-1 h-px bg-border" /> : null}
            <CommandGroup>
              <CommandGroupLabel className={COMMAND_GROUP_LABEL_CLASS}>
                {group.label}
              </CommandGroupLabel>
              {group.items.map((item) => (
                <CommandItem
                  key={item.id}
                  value={item.id}
                  shortcut={item.shortcut}
                  className={COMMAND_ITEM_CLASS}
                >
                  <span>{item.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </Fragment>
        ))}
        <CommandSeparator className="my-1 h-px bg-border" />
        <CommandGroup>
          <CommandItem
            value={COMMAND_LOGOUT_ITEM.id}
            className={cn(COMMAND_ITEM_CLASS, COMMAND_ITEM_DESTRUCTIVE_CLASS)}
          >
            <span>{COMMAND_LOGOUT_ITEM.label}</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
      <div className="border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
        {COMMAND_COPY.hints}
      </div>
    </Command>
  );
}

/** Командная палитра (⌘K / Ctrl+K) на UI SDK Command и общем Modal. */
export function CommandPalette({ open, onOpenChange, actions }: CommandPaletteProps) {
  const run = (value: string) => {
    onOpenChange(false);
    executeCommand(value, actions);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="command">
        <ModalTitle className="sr-only">{COMMAND_COPY.title}</ModalTitle>
        <ModalDescription className="sr-only">
          {COMMAND_COPY.description}
        </ModalDescription>
        <CommandGroupsList onAction={run} />
      </ModalContent>
    </Modal>
  );
}
