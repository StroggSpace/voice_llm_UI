import type { ReactNode } from "react";
import { SIDEBAR_COPY } from "../../config/navigation";

interface AppShellProps {
  sidebarOpen: boolean;
  sidebar: ReactNode;
  onCloseSidebar: () => void;
  children: ReactNode;
}

/** Каркас приложения: боковое меню + сдвигаемое рабочее пространство + scrim. */
export function AppShell({
  sidebarOpen,
  sidebar,
  onCloseSidebar,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      {sidebar}
      <div
        className="workspace-surface"
        data-sidebar-open={sidebarOpen ? "true" : "false"}
      >
        <div className="flex min-h-0 flex-1 flex-col" inert={sidebarOpen}>
          {children}
        </div>
        {sidebarOpen ? (
          <button
            type="button"
            aria-label={SIDEBAR_COPY.close}
            onClick={onCloseSidebar}
            className="sidebar-scrim"
          />
        ) : null}
      </div>
    </div>
  );
}
