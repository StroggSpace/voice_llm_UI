import { CHAT_COPY } from "../../config/chat";
import { ORB_STATE_HINTS } from "../../config/voice";
import type { ChatData } from "../api";

export interface WorkspaceStatus {
  text: string;
  active: boolean;
  pendingCount: number;
}

/** Вычислить статус шапки/меню из состояния чата и голоса. */
export function getWorkspaceStatus(
  chat: ChatData | null,
  voiceActive: boolean,
  copy: {
    loading: string;
    pendingForm: string;
    pendingPermission: string;
    running: string;
    voice: string;
    online: string;
  },
): WorkspaceStatus {
  const pendingCount =
    (chat?.pending_forms.length ?? 0) + (chat?.pending_permissions.length ?? 0);

  if (!chat) {
    return { text: copy.loading, active: false, pendingCount };
  }
  if (chat.pending_forms.length > 0) {
    return { text: copy.pendingForm, active: true, pendingCount };
  }
  if (chat.pending_permissions.length > 0) {
    return { text: copy.pendingPermission, active: true, pendingCount };
  }
  if (chat.running) {
    return { text: copy.running, active: true, pendingCount };
  }
  if (voiceActive) {
    return { text: copy.voice, active: true, pendingCount };
  }
  return { text: copy.online, active: false, pendingCount };
}

/** Подсказка под статусом орба с учётом ошибки/подключения. */
export function getOrbHint(
  state: keyof typeof ORB_STATE_HINTS,
  hasError: boolean,
): string {
  if (hasError) return ORB_STATE_HINTS.error;
  return ORB_STATE_HINTS[state];
}

/** Причина блокировки композера (форма, permission или ответ ассистента). */
export function getComposerBlockedReason(chat: ChatData): string | null {
  if (chat.pending_forms.length > 0) return CHAT_COPY.blockedForm;
  if (chat.pending_permissions.length > 0) return CHAT_COPY.blockedPermission;
  if (chat.running) return CHAT_COPY.blockedRunning;
  return null;
}
