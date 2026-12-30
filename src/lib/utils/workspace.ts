import { CHAT_COPY } from "../../config/chat";
import { ORB_STATE_HINTS } from "../../config/voice";
import type { ChatData } from "../api";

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
