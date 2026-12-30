import { APP_CONFIG } from "../config/app";
import {
  LOGOUT_ITEM,
  NAVIGATION_ITEMS,
  SIDEBAR_COPY,
  type AppPage,
  type NavigationItem,
} from "../config/navigation";
import { cn } from "../lib/utils/cn";
import { formatCount } from "../lib/utils/format";
import { ThemeCycleButton } from "./ThemeCycleButton";
import {
  Badge,
  Button,
  IconButton,
  NAV_BUTTON_ACTIVE,
  NAV_BUTTON_BASE,
  NAV_BUTTON_INACTIVE,
  SIDEBAR_PANEL_CLASS,
  StatusDot,
} from "./ui";

interface SidebarProps {
  page: AppPage;
  statusText: string;
  statusActive: boolean;
  tasksCount: number;
  collapsed: boolean;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void | Promise<void>;
}

function SidebarBrand({
  collapsed,
  statusText,
  statusActive,
}: Pick<SidebarProps, "collapsed" | "statusText" | "statusActive">) {
  if (collapsed) {
    return (
      <img
        src={APP_CONFIG.iconSrc}
        alt={APP_CONFIG.name}
        className="size-10 rounded-xl border border-border/70"
      />
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-3">
      <img
        src={APP_CONFIG.iconSrc}
        alt=""
        className="size-10 rounded-xl border border-border/70"
      />
      <div className="min-w-0">
        <p className="text-lg font-semibold tracking-tight">{APP_CONFIG.name}</p>
        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-2xs uppercase tracking-label text-muted-foreground">
          <StatusDot active={statusActive} />
          <span className="truncate">{statusText}</span>
        </div>
      </div>
    </div>
  );
}

function SidebarNavItem({
  item,
  active,
  collapsed,
  badge,
  onNavigate,
}: {
  item: NavigationItem;
  active: boolean;
  collapsed: boolean;
  badge?: string;
  onNavigate: (page: AppPage) => void;
}) {
  const Icon = item.icon;
  const tone = active ? NAV_BUTTON_ACTIVE : NAV_BUTTON_INACTIVE;
  if (collapsed) {
    return (
      <Button
        variant="bare"
        size="iconSquare"
        aria-label={item.label}
        title={item.label}
        aria-current={active ? "page" : undefined}
        onClick={() => onNavigate(item.id)}
        className={tone}
      >
        <Icon className="size-5" aria-hidden="true" />
      </Button>
    );
  }
  return (
    <Button
      variant="bare"
      size="bare"
      fullWidth
      aria-current={active ? "page" : undefined}
      onClick={() => onNavigate(item.id)}
      className={cn(NAV_BUTTON_BASE, tone)}
    >
      <span className="flex size-6 shrink-0 items-center justify-center">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">{item.label}</span>
      {badge ? <Badge tone="muted">{badge}</Badge> : null}
    </Button>
  );
}

/** Содержимое сайдбара: лого/название, навигация и две круглые кнопки. */
export function Sidebar({
  page,
  statusText,
  statusActive,
  tasksCount,
  collapsed,
  onNavigate,
  onLogout,
}: SidebarProps) {
  return (
    <div className={cn(SIDEBAR_PANEL_CLASS, collapsed && "items-center")}>
      <SidebarBrand
        collapsed={collapsed}
        statusText={statusText}
        statusActive={statusActive}
      />

      <nav
        aria-label={SIDEBAR_COPY.navAriaLabel}
        className={cn("flex flex-col gap-0.5", collapsed ? "items-center" : "w-full")}
      >
        {NAVIGATION_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.id}
            item={item}
            active={page === item.id}
            collapsed={collapsed}
            badge={
              item.id === "tasks" && tasksCount > 0
                ? formatCount(tasksCount)
                : undefined
            }
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <div
        className={cn(
          "mt-auto flex w-full gap-2",
          collapsed ? "flex-col items-center" : "items-center justify-between",
        )}
      >
        <ThemeCycleButton />
        <IconButton
          label={LOGOUT_ITEM.label}
          title={LOGOUT_ITEM.label}
          icon={<LOGOUT_ITEM.icon className="size-5" aria-hidden="true" />}
          variant="secondary"
          onClick={() => void onLogout()}
        />
      </div>
    </div>
  );
}
