import { ArrowLeftIcon, ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import { CHAT_COPY } from "../../config/chat";
import { TASK_STATUS_META } from "../../config/tasks";
import type { ChatMessage, TaskInfo } from "../../lib/api";
import { ChatMessageList } from "../chat/ChatMessageList";
import {
  Badge,
  Button,
  COMPACT_ACTION_BUTTON_CLASS,
  EmptyState,
  IconButton,
  Screen,
  ScreenBody,
  ScreenColumn,
  SectionLabel,
} from "../ui";

interface ActiveTaskViewProps {
  task: TaskInfo;
  messages: ChatMessage[];
  busy: boolean;
  onBack: () => void;
  onUnpin: () => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
}

function ActiveTaskCompletionButton({
  task,
  busy,
  onComplete,
  onReopen,
}: Pick<ActiveTaskViewProps, "task" | "busy" | "onComplete" | "onReopen">) {
  if (task.completed) {
    return (
      <Button
        variant="secondary"
        size="sm"
        className={COMPACT_ACTION_BUTTON_CLASS}
        disabled={busy}
        onClick={() => onReopen(task.id)}
      >
        {CHAT_COPY.taskReopen}
      </Button>
    );
  }
  return (
    <Button
      variant="primary"
      size="sm"
      className={COMPACT_ACTION_BUTTON_CLASS}
      disabled={busy}
      onClick={() => onComplete(task.id)}
    >
      {CHAT_COPY.taskComplete}
    </Button>
  );
}

function ActiveTaskActions({
  task,
  busy,
  onUnpin,
  onComplete,
  onReopen,
}: Pick<ActiveTaskViewProps, "task" | "busy" | "onUnpin" | "onComplete" | "onReopen">) {
  const meta = TASK_STATUS_META[task.status] ?? TASK_STATUS_META.active;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <Badge tone={meta.tone}>{meta.label}</Badge>
      <Button
        variant="secondary"
        size="sm"
        className={COMPACT_ACTION_BUTTON_CLASS}
        disabled={busy}
        onClick={onUnpin}
      >
        {CHAT_COPY.taskUnpin}
      </Button>
      <ActiveTaskCompletionButton
        task={task}
        busy={busy}
        onComplete={onComplete}
        onReopen={onReopen}
      />
    </div>
  );
}

function ActiveTaskHeader({
  task,
  busy,
  onBack,
  onUnpin,
  onComplete,
  onReopen,
}: Pick<
  ActiveTaskViewProps,
  "task" | "busy" | "onBack" | "onUnpin" | "onComplete" | "onReopen"
>) {
  return (
    <div className="flex shrink-0 items-start gap-3 border-b border-border/60 pb-3 pt-4">
      <IconButton
        label={CHAT_COPY.taskBack}
        title={CHAT_COPY.taskBackTitle}
        icon={<ArrowLeftIcon className="size-icon" aria-hidden="true" />}
        variant="secondary"
        onClick={onBack}
      />
      <div className="min-w-0 flex-1">
        <SectionLabel>{CHAT_COPY.taskActiveLabel}</SectionLabel>
        <h2 className="mt-1 break-words text-base font-semibold leading-snug tracking-tight">
          {task.title}
        </h2>
        <ActiveTaskActions
          task={task}
          busy={busy}
          onUnpin={onUnpin}
          onComplete={onComplete}
          onReopen={onReopen}
        />
      </div>
    </div>
  );
}

function ActiveTaskEmpty() {
  return (
    <EmptyState
      icon={ChatBubbleLeftRightIcon}
      title={CHAT_COPY.emptyTaskTitle}
      description={CHAT_COPY.emptyTaskMessages}
      className="flex-1"
    />
  );
}

/** Экран активной задачи, выбранной из списка задач. */
export function ActiveTaskView({
  task,
  messages,
  busy,
  onBack,
  onUnpin,
  onComplete,
  onReopen,
}: ActiveTaskViewProps) {
  return (
    <Screen>
      <ScreenColumn>
        <ActiveTaskHeader
          task={task}
          busy={busy}
          onBack={onBack}
          onUnpin={onUnpin}
          onComplete={onComplete}
          onReopen={onReopen}
        />
      </ScreenColumn>
      <ScreenBody className="pt-3">
        <ChatMessageList messages={messages} empty={<ActiveTaskEmpty />} />
      </ScreenBody>
    </Screen>
  );
}
