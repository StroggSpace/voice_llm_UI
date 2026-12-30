import type { ReactNode } from "react";
import { Button as SdkButton } from "@ui-sdk/react/button";
import { Bars3Icon, ViewColumnsIcon } from "@heroicons/react/24/outline";
import { WORKSPACE_COPY } from "../../config/app";
import {
  getPageTitle,
  SIDEBAR_COPY,
  type AppPage,
} from "../../config/navigation";
import { cn } from "../../lib/utils/cn";
import { IconButton, WINDOW_OVERLAY_CLASS } from "../ui";

interface AppShellProps {
  page: AppPage;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  renderSidebar: (collapsed: boolean) => ReactNode;
  onOpenSidebar: () => void;
  onCloseSidebar: () => void;
  onToggleSidebarCollapsed: () => void;
  children: ReactNode;
}

/**
 * Каркас приложения: сайдбар на общей подложке и окно страницы со своей шапкой.
 * На мобильном окно сдвигается вправо, открывая меню под собой.
 */
export function AppShell({
  page,
  sidebarOpen,
  sidebarCollapsed,
  renderSidebar,
  onOpenSidebar,
  onCloseSidebar,
  onToggleSidebarCollapsed,
  children,
}: AppShellProps) {
  const toggleLabel = sidebarCollapsed ? SIDEBAR_COPY.expand : SIDEBAR_COPY.collapse;

  return (
    <div className="relative flex h-app overflow-hidden bg-background p-3 lg:gap-4 lg:p-4">
      <aside
        aria-label={SIDEBAR_COPY.ariaLabel}
        className={cn(
          "app-sidebar hidden shrink-0 flex-col lg:flex",
          sidebarCollapsed ? "w-16 py-4" : "w-60 px-3 py-4",
        )}
      >
        {renderSidebar(sidebarCollapsed)}
      </aside>

      <aside
        aria-label={SIDEBAR_COPY.ariaLabel}
        aria-hidden={!sidebarOpen}
        inert={!sidebarOpen}
        className="absolute inset-y-0 left-0 z-0 flex w-drawer flex-col pb-safe-drawer pl-safe-drawer pr-4 pt-safe-drawer lg:hidden"
      >
        {renderSidebar(false)}
      </aside>

      <div
        data-drawer-open={sidebarOpen ? "true" : "false"}
        className="app-window relative z-10 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-window border border-border bg-card shadow-xl"
      >
        <header className="flex h-14 shrink-0 items-center gap-1.5 border-b border-border/60 px-2.5">
          <div className="hidden lg:flex">
            <IconButton
              label={toggleLabel}
              title={toggleLabel}
              icon={<ViewColumnsIcon className="size-5" aria-hidden="true" />}
              variant="ghost"
              onClick={onToggleSidebarCollapsed}
            />
          </div>
          <div className="flex lg:hidden">
            <IconButton
              label={WORKSPACE_COPY.menuOpen}
              title={WORKSPACE_COPY.menuTitle}
              icon={<Bars3Icon className="size-5" aria-hidden="true" />}
              variant="ghost"
              onClick={onOpenSidebar}
            />
          </div>
          <h1 className="truncate text-base font-medium text-foreground">
            {getPageTitle(page)}
          </h1>
        </header>

        {sidebarOpen ? (
          <SdkButton
            aria-label={SIDEBAR_COPY.close}
            onClick={onCloseSidebar}
            className={WINDOW_OVERLAY_CLASS}
          />
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}
