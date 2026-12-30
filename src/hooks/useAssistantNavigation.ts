import { useCallback, useEffect, useState } from "react";
import { HOTKEYS, type AppPage } from "../config/navigation";
import {
  clearShortcutParams,
  readInitialShortcut,
  type ShortcutParams,
} from "../lib/utils/url";

function getInitialPage(shortcut: ShortcutParams): AppPage {
  if (shortcut.voice) return "voice";
  if (shortcut.tasks) return "tasks";
  if (shortcut.settings) return "settings";
  return "chat";
}

/** Навигация рабочего пространства: активная страница, мобильное меню, задача, ⌘,. */
export function useAssistantNavigation() {
  const [shortcut] = useState(readInitialShortcut);
  const [page, setPage] = useState<AppPage>(() => getInitialPage(shortcut));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [taskViewOpen, setTaskViewOpen] = useState(false);

  useEffect(() => {
    clearShortcutParams();
  }, []);

  const openPage = useCallback((next: AppPage) => {
    setPage(next);
    setSidebarOpen(false);
    if (next !== "tasks") setTaskViewOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.key === HOTKEYS.settings) {
        event.preventDefault();
        setPage("settings");
        setSidebarOpen(false);
        return;
      }
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const toggleSidebarCollapsed = useCallback(
    () => setSidebarCollapsed((collapsed) => !collapsed),
    [],
  );

  const openChat = useCallback(() => openPage("chat"), [openPage]);
  const openVoice = useCallback(() => openPage("voice"), [openPage]);
  const openTasks = useCallback(() => {
    setTaskViewOpen(false);
    openPage("tasks");
  }, [openPage]);
  const openSettings = useCallback(() => openPage("settings"), [openPage]);

  const openTaskView = useCallback(() => {
    setPage("tasks");
    setTaskViewOpen(true);
    setSidebarOpen(false);
  }, []);

  const closeTaskView = useCallback(() => setTaskViewOpen(false), []);

  return {
    page,
    sidebarOpen,
    sidebarCollapsed,
    taskViewOpen,
    openSidebar,
    closeSidebar,
    toggleSidebarCollapsed,
    openPage,
    openChat,
    openVoice,
    openTasks,
    openSettings,
    openTaskView,
    closeTaskView,
  };
}
