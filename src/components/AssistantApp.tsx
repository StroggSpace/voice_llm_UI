import { useCallback, useEffect, useRef } from "react";
import { useTheme } from "@pipecat-ai/voice-ui-kit";
import { AnimatePresence, motion } from "motion/react";
import { WORKSPACE_COPY } from "../config/app";
import { NOTIFICATION_COPY, NOTIFICATION_KEYS } from "../config/notifications";
import { TASKS_COPY } from "../config/tasks";
import type { ThemePreference, WorkspaceView } from "../config/navigation";
import { useAssistantActions } from "../hooks/useAssistantActions";
import { useAssistantData } from "../hooks/useAssistantData";
import { useAssistantNavigation } from "../hooks/useAssistantNavigation";
import type { ChatData, TaskInfo } from "../lib/api";
import { notify } from "../lib/notifications";
import { getWorkspaceStatus } from "../lib/utils/workspace";
import { ActiveTaskView } from "./chat/ActiveTaskView";
import { ChatPanel } from "./chat/ChatPanel";
import { CommandPalette } from "./CommandPalette";
import { AppShell } from "./layout/AppShell";
import { WorkspaceHeader } from "./layout/WorkspaceHeader";
import { SettingsDialog } from "./SettingsDialog";
import { Sidebar } from "./Sidebar";
import { ErrorState, LoadingState } from "./ui";
import { VoiceControl } from "./voice/VoiceControl";

interface AssistantAppProps {
  onLogout: () => void | Promise<void>;
}

interface WorkspaceBodyProps {
  chat: ChatData | null;
  loading: boolean;
  refresh: () => Promise<void>;
  pinnedTask: TaskInfo | null;
  showTaskView: boolean;
  voiceOpen: boolean;
  busy: boolean;
  busyAction: string | null;
  onSend: (text: string) => Promise<boolean>;
  onReplyForm: (formId: string, answer: Record<string, unknown>) => Promise<boolean>;
  onCancelForm: (formId: string) => Promise<void>;
  onReplyPermission: (
    requestId: string,
    decision: "once" | "reject",
  ) => Promise<boolean>;
  onOpenVoice: () => void;
  onBackFromTask: () => void;
  onUnpin: () => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
}

function WorkspaceLoadingOrError({
  loading,
  onRetry,
}: {
  loading: boolean;
  onRetry: () => void;
}) {
  if (loading) {
    return <LoadingState label={WORKSPACE_COPY.loading} className="flex-1" />;
  }
  return (
    <ErrorState
      title={WORKSPACE_COPY.loadErrorTitle}
      onRetry={onRetry}
      retryLabel={WORKSPACE_COPY.retryLoad}
      className="flex-1"
    />
  );
}

function TaskScreen(props: WorkspaceBodyProps & { task: TaskInfo; chat: ChatData }) {
  return (
    <motion.div
      key="task-view"
      initial={{ opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <ActiveTaskView
        task={props.task}
        messages={props.chat.pinned_task_messages}
        busy={props.busy}
        onBack={props.onBackFromTask}
        onUnpin={props.onUnpin}
        onComplete={props.onComplete}
        onReopen={props.onReopen}
      />
    </motion.div>
  );
}

function DialogScreen(props: WorkspaceBodyProps & { chat: ChatData }) {
  return (
    <motion.div
      key="chat-view"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 14 }}
      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <ChatPanel
        chat={props.chat}
        busy={props.busy}
        sending={props.busyAction === "send"}
        onSend={props.onSend}
        onReplyForm={props.onReplyForm}
        onCancelForm={props.onCancelForm}
        onReplyPermission={props.onReplyPermission}
        onOpenVoice={props.onOpenVoice}
      />
    </motion.div>
  );
}

function WorkspaceBody(props: WorkspaceBodyProps) {
  if (!props.chat) {
    return (
      <WorkspaceLoadingOrError loading={props.loading} onRetry={() => void props.refresh()} />
    );
  }

  const chat = props.chat;
  return (
    <div className="flex min-h-0 flex-1 flex-col" inert={props.voiceOpen}>
      <AnimatePresence initial={false} mode="wait">
        {props.showTaskView && props.pinnedTask ? (
          <TaskScreen {...props} chat={chat} task={props.pinnedTask} />
        ) : (
          <DialogScreen {...props} chat={chat} />
        )}
      </AnimatePresence>
    </div>
  );
}

/** Рабочее пространство ассистента: диалог, голос, меню и активная задача. */
export function AssistantApp({ onLogout }: AssistantAppProps) {
  const { theme, setTheme } = useTheme();
  const navigation = useAssistantNavigation();
  const actionsRef = useRef<ReturnType<typeof useAssistantActions> | null>(null);

  const handleTaskFinished = useCallback((task: TaskInfo) => {
    notify({
      key: NOTIFICATION_KEYS.taskComplete(task.id),
      kind: "task",
      severity: "success",
      title: TASKS_COPY.taskFinishedTitle,
      description: task.title,
      duration: NOTIFICATION_COPY.taskFinishedDuration,
      actions: [
        {
          label: TASKS_COPY.taskFinishedAction,
          onClick: () => {
            void actionsRef.current?.openTaskFromNotification(task.id);
          },
        },
      ],
    });
  }, []);

  const data = useAssistantData({ onTaskFinished: handleTaskFinished });
  const actions = useAssistantActions({
    refresh: data.refresh,
    onTaskOpened: navigation.openTaskView,
    onTaskClosed: navigation.closeTaskView,
  });

  useEffect(() => {
    actionsRef.current = actions;
  }, [actions]);

  const pinnedTask = data.chat?.pinned_task ?? null;
  const showTaskView = navigation.taskViewOpen && pinnedTask !== null;
  const status = getWorkspaceStatus(
    data.chat,
    navigation.voiceOpen,
    WORKSPACE_COPY.status,
  );
  const activeView: WorkspaceView = navigation.voiceOpen
    ? "voice"
    : showTaskView
      ? "task"
      : "chat";

  return (
    <>
      <AppShell
        sidebarOpen={navigation.sidebarOpen}
        onCloseSidebar={navigation.closeSidebar}
        sidebar={
          <Sidebar
            open={navigation.sidebarOpen}
            statusText={status.text}
            statusActive={status.active}
            activeView={activeView}
            tab={navigation.sidebarTab}
            onTabChange={navigation.setSidebarTab}
            theme={theme as ThemePreference}
            onChat={navigation.openChat}
            onVoice={navigation.openVoice}
            onSettings={navigation.openSettings}
            onCommand={navigation.openCommand}
            onTheme={(next) => setTheme(next)}
            onLogout={onLogout}
            tasks={data.tasks}
            pinnedTaskId={pinnedTask?.id ?? null}
            selectedStatuses={data.selectedStatuses}
            onChangeStatuses={data.setSelectedStatuses}
            onClearStatuses={data.clearStatuses}
            busy={actions.busy}
            onPin={(taskId) => void actions.pinTask(taskId)}
            onComplete={(taskId) => void actions.completeTask(taskId)}
            onReopen={(taskId) => void actions.reopenTask(taskId)}
          />
        }
      >
        <WorkspaceHeader
          statusText={status.text}
          statusActive={status.active}
          pendingCount={status.pendingCount}
          onOpenMenu={() => navigation.openSidebar("menu")}
          onOpenSettings={navigation.openSettings}
        />

        <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
          <WorkspaceBody
            chat={data.chat}
            loading={data.loading}
            refresh={data.refresh}
            pinnedTask={pinnedTask}
            showTaskView={showTaskView}
            voiceOpen={navigation.voiceOpen}
            busy={actions.busy}
            busyAction={actions.busyAction}
            onSend={actions.send}
            onReplyForm={actions.replyToForm}
            onCancelForm={actions.cancelForm}
            onReplyPermission={actions.replyToPermission}
            onOpenVoice={navigation.openVoice}
            onBackFromTask={navigation.closeTaskView}
            onUnpin={() => void actions.unpinTask()}
            onComplete={(taskId) => void actions.completeTask(taskId)}
            onReopen={(taskId) => void actions.reopenTask(taskId)}
          />

          <VoiceControl
            open={navigation.voiceOpen}
            onOpenChange={navigation.setVoiceOpen}
          />
        </div>
      </AppShell>

      {navigation.settingsOpen ? (
        <SettingsDialog onClose={() => navigation.setSettingsOpen(false)} />
      ) : null}

      <CommandPalette
        open={navigation.paletteOpen}
        onOpenChange={navigation.setPaletteOpen}
        actions={{
          onChat: navigation.openChat,
          onTasks: () => navigation.openSidebar("tasks"),
          onOpenVoice: navigation.openVoice,
          onOpenSettings: navigation.openSettings,
          onTheme: (next) => setTheme(next),
          onLogout,
        }}
      />
    </>
  );
}
