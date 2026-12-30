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
} from "./ui";

interface SidebarProps {
  page: AppPage;
  tasksCount: number;
  collapsed: boolean;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void | Promise<void>;
}

function SidebarBrand({ collapsed }: Pick<SidebarProps, "collapsed">) {
  if (collapsed) {
    return (
      <img
        src={APP_CONFIG.iconSrc}
        alt={APP_CONFIG.name}
        className="size-logo rounded-card border border-border/70"
      />
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-3">
      <img
        src={APP_CONFIG.iconSrc}
        alt=""
        className="size-logo rounded-card border border-border/70"
      />
      <p className="min-w-0 truncate text-lg font-semibold tracking-tight">
        {APP_CONFIG.name}
      </p>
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
        <Icon className="size-icon" aria-hidden="true" />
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
      <span className="flex size-icon-lg shrink-0 items-center justify-center">
        <Icon className="size-icon" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">{item.label}</span>
      {badge ? <Badge tone="muted">{badge}</Badge> : null}
    </Button>
  );
}

/** Содержимое сайдбара: лого/название, навигация и две круглые кнопки. */
export function Sidebar({
  page,
  tasksCount,
  collapsed,
  onNavigate,
  onLogout,
}: SidebarProps) {
  return (
    <div className={cn(SIDEBAR_PANEL_CLASS, collapsed && "items-center")}>
      <SidebarBrand collapsed={collapsed} />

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
          icon={<LOGOUT_ITEM.icon className="size-icon" aria-hidden="true" />}
          variant="secondary"
          onClick={() => void onLogout()}
        />
      </div>
    </div>
  );
}
