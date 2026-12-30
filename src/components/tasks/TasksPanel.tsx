import { motion } from "motion/react";
import { QueueListIcon } from "@heroicons/react/24/outline";
import { LIST_ITEM_VARIANTS, MOTION_TRANSITIONS } from "../../config/motion";
import { TASK_STATUS_FILTERS, TASK_STATUS_META, TASKS_COPY } from "../../config/tasks";
import type { TaskInfo, TaskStatus } from "../../lib/api";
import { cn } from "../../lib/utils/cn";
import { formatTimestamp } from "../../lib/utils/format";
import {
  Badge,
  Button,
  ChipToggle,
  ChipToggleGroup,
  COMPACT_ACTION_BUTTON_CLASS,
  EmptyState,
  SURFACE_BASE,
  SURFACE_PADDING,
  SURFACE_VARIANTS,
} from "../ui";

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

function TaskFilters({
  selectedStatuses,
  onChangeStatuses,
  onClearStatuses,
}: Pick<TasksPanelProps, "selectedStatuses" | "onChangeStatuses" | "onClearStatuses">) {
  const hasFilter = selectedStatuses.length > 0;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <ChipToggle
        pressed={!hasFilter}
        onPressedChange={() => onClearStatuses()}
      >
        {TASKS_COPY.filterAll}
      </ChipToggle>
      <ChipToggleGroup
        multiple
        ariaLabel={TASKS_COPY.filterAriaLabel}
        value={selectedStatuses}
        onValueChange={(value) => onChangeStatuses(value as TaskStatus[])}
        className="flex flex-wrap gap-1.5"
      >
        {TASK_STATUS_FILTERS.map((filter) => (
          <ChipToggle key={filter.value} value={filter.value}>
            {filter.label}
          </ChipToggle>
        ))}
      </ChipToggleGroup>
    </div>
  );
}

function TaskEmpty({ filtered }: { filtered: boolean }) {
  return (
    <EmptyState
      icon={QueueListIcon}
      title={filtered ? TASKS_COPY.emptyFiltered : TASKS_COPY.empty}
      description={filtered ? undefined : TASKS_COPY.emptyHint}
      compact
      className="flex-1"
    />
  );
}

function TaskCompletionButton({
  task,
  busy,
  onComplete,
  onReopen,
}: Pick<TasksPanelProps, "busy" | "onComplete" | "onReopen"> & { task: TaskInfo }) {
  if (task.completed) {
    return (
      <Button
        variant="secondary"
        size="sm"
        className={COMPACT_ACTION_BUTTON_CLASS}
        disabled={busy}
        onClick={() => onReopen(task.id)}
      >
        {TASKS_COPY.reopen}
      </Button>
    );
  }
  return (
    <Button
      variant="secondary"
      size="sm"
      className={COMPACT_ACTION_BUTTON_CLASS}
      disabled={busy}
      onClick={() => onComplete(task.id)}
    >
      {TASKS_COPY.complete}
    </Button>
  );
}

function TaskActions({
  task,
  isPinned,
  busy,
  onPin,
  onComplete,
  onReopen,
}: Pick<TasksPanelProps, "busy" | "onPin" | "onComplete" | "onReopen"> & {
  task: TaskInfo;
  isPinned: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Button
        variant="secondary"
        size="sm"
        className={COMPACT_ACTION_BUTTON_CLASS}
        disabled={busy}
        onClick={() => onPin(task.id)}
      >
        {isPinned ? TASKS_COPY.opened : TASKS_COPY.open}
      </Button>
      <TaskCompletionButton
        task={task}
        busy={busy}
        onComplete={onComplete}
        onReopen={onReopen}
      />
    </div>
  );
}

function PinnedMark() {
  return (
    <span
      aria-hidden="true"
      className="absolute bottom-2 left-0 top-2 w-0.5 rounded-full bg-primary"
    />
  );
}

function TaskCard({
  task,
  isPinned,
  busy,
  onPin,
  onComplete,
  onReopen,
}: Pick<TasksPanelProps, "busy" | "onPin" | "onComplete" | "onReopen"> & {
  task: TaskInfo;
  isPinned: boolean;
}) {
  const meta = TASK_STATUS_META[task.status] ?? TASK_STATUS_META.active;
  return (
    <motion.article
      layout
      variants={LIST_ITEM_VARIANTS}
      initial="hidden"
      animate="visible"
      transition={MOTION_TRANSITIONS.layout}
      className={cn(
        SURFACE_BASE,
        isPinned ? SURFACE_VARIANTS.accent : SURFACE_VARIANTS.subtle,
        SURFACE_PADDING.sm,
        "relative flex flex-col gap-1.5 rounded-xl",
      )}
    >
      {isPinned ? <PinnedMark /> : null}
      <div className="flex items-start justify-between gap-2">
        <Button
          variant="bare"
          size="bare"
          onClick={() => onPin(task.id)}
          disabled={busy}
          className="min-w-0 flex-1 justify-start whitespace-normal break-words text-sm font-medium leading-snug"
        >
          {task.title}
        </Button>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>
      <div className="flex items-center justify-between gap-2 font-mono text-2xs text-muted-foreground">
        <span>{formatTimestamp(task.updated ?? task.created)}</span>
        {isPinned ? (
          <span className="inline-flex items-center gap-1 text-primary">
            {TASKS_COPY.activeMark}
          </span>
        ) : null}
      </div>
      <TaskActions
        task={task}
        isPinned={isPinned}
        busy={busy}
        onPin={onPin}
        onComplete={onComplete}
        onReopen={onReopen}
      />
    </motion.article>
  );
}

function TaskList({
  tasks,
  pinnedTaskId,
  hasFilter,
  busy,
  onPin,
  onComplete,
  onReopen,
}: Omit<TasksPanelProps, "selectedStatuses" | "onChangeStatuses" | "onClearStatuses"> & {
  hasFilter: boolean;
}) {
  if (tasks.length === 0) {
    return <TaskEmpty filtered={hasFilter} />;
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain pr-0.5">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          isPinned={task.id === pinnedTaskId}
          busy={busy}
          onPin={onPin}
          onComplete={onComplete}
          onReopen={onReopen}
        />
      ))}
    </div>
  );
}

/** Список задач-сессий executor: фильтры по статусам и карточки задач. */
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
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <TaskFilters
        selectedStatuses={selectedStatuses}
        onChangeStatuses={onChangeStatuses}
        onClearStatuses={onClearStatuses}
      />
      <TaskList
        tasks={tasks}
        pinnedTaskId={pinnedTaskId}
        hasFilter={selectedStatuses.length > 0}
        busy={busy}
        onPin={onPin}
        onComplete={onComplete}
        onReopen={onReopen}
      />
    </div>
  );
}
