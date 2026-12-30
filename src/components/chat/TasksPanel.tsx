import { motion } from "motion/react";
import { Button } from "@ui-sdk/react/button";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import type { TaskInfo, TaskStatus } from "../../lib/api";
import { BTN_SECONDARY, STATUS_CLASSES, STATUS_LABELS, formatTimestamp } from "./styles";

interface TasksPanelProps {
  tasks: TaskInfo[];
  pinnedTaskId: string | null;
  selectedStatuses: TaskStatus[];
  onChangeStatuses: (statuses: TaskStatus[]) => void;
  onClearStatuses: () => void;
  busy: boolean;
  onPin: (taskId: string) => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
}

const STATUS_FILTERS: { value: TaskStatus; label: string }[] = [
  { value: "active", label: "Активные" },
  { value: "paused", label: "Пауза" },
  { value: "completed", label: "Готово" },
];

const FILTER_CHIP_CLASS =
  "h-auto min-h-10 rounded-md border border-border/80 bg-transparent px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground transition hover:bg-secondary data-pressed:border-primary data-pressed:bg-primary data-pressed:text-primary-foreground";

/** Список задач-сессий executor для бокового меню. */
export function TasksPanel({
  tasks,
  pinnedTaskId,
  selectedStatuses,
  onChangeStatuses,
  onClearStatuses,
  busy,
  onPin,
  onComplete,
  onReopen,
}: TasksPanelProps) {
  const hasFilter = selectedStatuses.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <Toggle
          pressed={!hasFilter}
          onPressedChange={() => onClearStatuses()}
          className={FILTER_CHIP_CLASS}
        >
          Все
        </Toggle>
        <ToggleGroup
          multiple
          aria-label="Фильтр задач по статусу"
          value={selectedStatuses}
          onValueChange={(value: string[]) => onChangeStatuses(value as TaskStatus[])}
          className="flex flex-wrap gap-1.5"
        >
          {STATUS_FILTERS.map((filter) => (
            <Toggle key={filter.value} value={filter.value} className={FILTER_CHIP_CLASS}>
              {filter.label}
            </Toggle>
          ))}
        </ToggleGroup>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain pr-0.5">
        {tasks.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {hasFilter ? "Нет задач с фильтром" : "Задач пока нет"}
            </p>
            <p className="text-xs text-muted-foreground/80">
              Задачи появляются, когда ассистент подключает исполнителя.
            </p>
          </div>
        ) : (
          tasks.map((task) => {
            const isPinned = task.id === pinnedTaskId;
            const statusLabel = STATUS_LABELS[task.status] ?? task.status;
            const statusClass = STATUS_CLASSES[task.status] ?? STATUS_CLASSES.active;
            return (
              <motion.article
                key={task.id}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className={`relative flex flex-col gap-1.5 rounded-lg border px-3 py-2.5 transition ${
                  isPinned
                    ? "border-primary/50 bg-accent/50"
                    : "border-border/60 bg-transparent hover:border-border hover:bg-secondary/30"
                }`}
              >
                {isPinned ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-primary"
                  />
                ) : null}
                <div className="flex items-start justify-between gap-2">
                  <Button
                    type="button"
                    onClick={() => onPin(task.id)}
                    disabled={busy}
                    className="h-auto min-w-0 flex-1 justify-start whitespace-normal break-words rounded-none border-0 bg-transparent p-0 text-left text-sm font-medium leading-snug text-foreground hover:bg-transparent hover:text-primary"
                  >
                    {task.title}
                  </Button>
                  <span
                    className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${statusClass}`}
                  >
                    {statusLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
                  <span>{formatTimestamp(task.updated ?? task.created)}</span>
                  {isPinned ? (
                    <span className="inline-flex items-center gap-1 text-primary">АКТИВНАЯ</span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    className={`${BTN_SECONDARY} min-h-9 rounded-md px-2.5 py-1.5 text-xs`}
                    disabled={busy}
                    onClick={() => onPin(task.id)}
                  >
                    {isPinned ? "Открыта" : "Открыть"}
                  </Button>
                  {task.completed ? (
                    <Button
                      type="button"
                      className={`${BTN_SECONDARY} min-h-9 rounded-md px-2.5 py-1.5 text-xs`}
                      disabled={busy}
                      onClick={() => onReopen(task.id)}
                    >
                      Вернуть
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      className={`${BTN_SECONDARY} min-h-9 rounded-md px-2.5 py-1.5 text-xs`}
                      disabled={busy}
                      onClick={() => onComplete(task.id)}
                    >
                      Завершить
                    </Button>
                  )}
                </div>
              </motion.article>
            );
          })
        )}
      </div>
    </div>
  );
}
