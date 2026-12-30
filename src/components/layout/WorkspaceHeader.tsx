import { Bars3Icon, Cog6ToothIcon } from "@heroicons/react/24/outline";
import { APP_CONFIG, WORKSPACE_COPY } from "../../config/app";
import {
  Badge,
  IconButton,
  PAGE_TITLE_CLASS,
  StatusDot,
} from "../ui";
import { ThemeMenu } from "../ThemeMenu";

interface WorkspaceHeaderProps {
  statusText: string;
  statusActive: boolean;
  pendingCount: number;
  onOpenMenu: () => void;
  onOpenSettings: () => void;
}

function PendingCounter({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <Badge tone="danger" className="rounded px-1 py-0 leading-4">
      {count}
    </Badge>
  );
}

/** Верхняя панель рабочего пространства: бургер, статус, настройки и тема. */
export function WorkspaceHeader({
  statusText,
  statusActive,
  pendingCount,
  onOpenMenu,
  onOpenSettings,
}: WorkspaceHeaderProps) {
  return (
    <header className="relative z-20 shrink-0 border-b border-border/60 bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <IconButton
            label={WORKSPACE_COPY.menuOpen}
            title={WORKSPACE_COPY.menuTitle}
            icon={<Bars3Icon className="size-5" aria-hidden="true" />}
            variant="secondary"
            className="border-border/80 bg-card/70"
            onClick={onOpenMenu}
          />
          <div className="min-w-0">
            <h1 className={PAGE_TITLE_CLASS}>{APP_CONFIG.name}</h1>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              <StatusDot active={statusActive} />
              <span className="truncate">{statusText}</span>
              <PendingCounter count={pendingCount} />
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 rounded-full border border-border/70 bg-card/70 p-1">
          <IconButton
            label={WORKSPACE_COPY.settingsTitle}
            icon={<Cog6ToothIcon className="size-5" aria-hidden="true" />}
            onClick={onOpenSettings}
          />
          <ThemeMenu />
        </div>
      </div>
    </header>
  );
}
