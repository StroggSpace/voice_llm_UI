import { Button } from "@ui-sdk/react/button";
import type { PendingPermission } from "../../lib/api";
import { BTN_PRIMARY, BTN_SECONDARY } from "./styles";

interface PermissionCardProps {
  permission: PendingPermission;
  busy: boolean;
  onReply: (requestId: string, decision: "once" | "reject") => Promise<boolean>;
}

const ACTION_LABELS: Record<string, string> = {
  edit: "Изменение файла",
  write: "Запись файла",
  bash: "Выполнение команды",
};

/** Карточка подтверждения permission.asked для чата. */
export function PermissionCard({ permission, busy, onReply }: PermissionCardProps) {
  const actionLabel = ACTION_LABELS[permission.action] ?? permission.action;

  return (
    <div className="rounded-2xl border border-amber-500/40 bg-amber-50/80 p-4 shadow-sm dark:bg-amber-950/25">
      <div className="flex flex-col gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-100">
          <span className="flex size-5 items-center justify-center rounded-full bg-amber-500/20 text-[11px] text-amber-700 dark:text-amber-200">
            !
          </span>
          Нужно подтверждение: {actionLabel}
        </h3>
        {permission.message ? (
          <p className="text-sm text-amber-900/80 dark:text-amber-100/80">
            {permission.message}
          </p>
        ) : null}
        {permission.resources.length > 0 ? (
          <ul className="flex flex-col gap-1">
            {permission.resources.map((resource) => (
              <li
                key={resource}
                className="break-all rounded-lg border border-amber-500/15 bg-background/70 px-2.5 py-1.5 font-mono text-xs text-foreground"
              >
                {resource}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          className={BTN_SECONDARY}
          disabled={busy}
          onClick={() => void onReply(permission.id, "reject")}
        >
          Отклонить
        </Button>
        <Button
          type="button"
          className={BTN_PRIMARY}
          disabled={busy}
          onClick={() => void onReply(permission.id, "once")}
        >
          {busy ? "Отправка…" : "Разрешить"}
        </Button>
      </div>
    </div>
  );
}
