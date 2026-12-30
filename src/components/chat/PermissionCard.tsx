import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { FORM_COPY, PERMISSION_ACTION_LABELS } from "../../config/forms";
import type { PendingPermission } from "../../lib/api";
import { Button, Card } from "../ui";

interface PermissionCardProps {
  permission: PendingPermission;
  busy: boolean;
  onReply: (requestId: string, decision: "once" | "reject") => Promise<boolean>;
}

function PermissionResources({ resources }: { resources: string[] }) {
  if (resources.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1">
      {resources.map((resource) => (
        <li
          key={resource}
          className="break-all rounded-control border border-warning/20 bg-background/70 px-2.5 py-1.5 font-mono text-xs text-foreground"
        >
          {resource}
        </li>
      ))}
    </ul>
  );
}

/** Карточка подтверждения permission.asked для чата. */
export function PermissionCard({ permission, busy, onReply }: PermissionCardProps) {
  const actionLabel = PERMISSION_ACTION_LABELS[permission.action] ?? permission.action;

  return (
    <Card variant="warning" padding="md">
      <div className="flex flex-col gap-2">
        <h3 className="flex items-start gap-2 text-sm font-semibold leading-snug text-warning">
          <ExclamationTriangleIcon className="mt-0.5 size-icon-sm shrink-0" aria-hidden="true" />
          <span>
            {FORM_COPY.permissions.titlePrefix}: {actionLabel}
          </span>
        </h3>
        {permission.message ? (
          <p className="text-sm leading-relaxed text-foreground/80">{permission.message}</p>
        ) : null}
        <PermissionResources resources={permission.resources} />
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => void onReply(permission.id, "reject")}
        >
          {FORM_COPY.permissions.reject}
        </Button>
        <Button
          variant="primary"
          disabled={busy}
          loading={busy}
          onClick={() => void onReply(permission.id, "once")}
        >
          {busy ? FORM_COPY.permissions.sending : FORM_COPY.permissions.allow}
        </Button>
      </div>
    </Card>
  );
}
