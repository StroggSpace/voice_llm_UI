import { useCallback, useEffect, useState } from "react";
import { HOTKEYS, type SidebarTab } from "../config/navigation";
import { clearShortcutParams, readInitialShortcut } from "../lib/utils/url";

/** Навигационное состояние рабочего пространства: меню, голос, задача, модалки, ⌘K. */
export function useAssistantNavigation() {
  const [shortcut] = useState(readInitialShortcut);
  const [sidebarOpen, setSidebarOpen] = useState(shortcut.tasks);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>(
    shortcut.tasks ? "tasks" : "menu",
  );
  const [settingsOpen, setSettingsOpen] = useState(shortcut.settings);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(shortcut.voice);
  const [taskViewOpen, setTaskViewOpen] = useState(false);

  useEffect(() => {
    clearShortcutParams();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.key.toLowerCase() === HOTKEYS.commandPalette) {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (modifier && event.key === HOTKEYS.settings) {
        event.preventDefault();
        setSidebarOpen(false);
        setSettingsOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSidebar = useCallback((tab: SidebarTab = "menu") => {
    setSidebarTab(tab);
    setSidebarOpen(true);
  }, []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  const openChat = useCallback(() => {
    setSidebarOpen(false);
    setTaskViewOpen(false);
    setVoiceOpen(false);
  }, []);

  const openVoice = useCallback(() => {
    setSidebarOpen(false);
    setVoiceOpen(true);
  }, []);

  const openSettings = useCallback(() => {
    setSidebarOpen(false);
    setSettingsOpen(true);
  }, []);

  const openCommand = useCallback(() => {
    setSidebarOpen(false);
    setPaletteOpen(true);
  }, []);

  const openTaskView = useCallback(() => {
    setTaskViewOpen(true);
    setSidebarOpen(false);
  }, []);

  const closeTaskView = useCallback(() => setTaskViewOpen(false), []);

  return {
    sidebarOpen,
    sidebarTab,
    setSidebarTab,
    settingsOpen,
    paletteOpen,
    voiceOpen,
    taskViewOpen,
    setSidebarOpen,
    setSettingsOpen,
    setPaletteOpen,
    setVoiceOpen,
    openSidebar,
    closeSidebar,
    openChat,
    openVoice,
    openSettings,
    openCommand,
    openTaskView,
    closeTaskView,
  };
}
