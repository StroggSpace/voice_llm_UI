import { motion } from "motion/react";
import { CommandLineIcon, PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { CHAT_COPY, CHAT_INPUT_CONFIG, CHAT_QUICK_PROMPTS } from "../../config/chat";
import { FADE_UP_VARIANTS } from "../../config/motion";
import { useComposer } from "../../hooks/useComposer";
import type { ChatData, PendingPermission } from "../../lib/api";
import { getComposerBlockedReason } from "../../lib/utils/workspace";
import { AsciiReveal } from "../chat/AsciiReveal";
import { ChatMessageList } from "../chat/ChatMessageList";
import { FormCard } from "../chat/FormCard";
import { PermissionCard } from "../chat/PermissionCard";
import {
  Button,
  COMPOSER_SHELL_CLASS,
  COMPOSER_TEXTAREA_CLASS,
  EmptyState,
  Screen,
  ScreenBody,
  ScreenColumn,
  Textarea,
} from "../ui";

interface ChatPageProps {
  chat: ChatData;
  busy: boolean;
  sending: boolean;
  onSend: (text: string) => Promise<boolean>;
  onReplyForm: (formId: string, answer: Record<string, unknown>) => Promise<boolean>;
  onCancelForm: (formId: string) => Promise<void>;
  onReplyPermission: (
    requestId: string,
    decision: "once" | "reject",
  ) => Promise<boolean>;
}

type ComposerState = ReturnType<typeof useComposer>;

function ChatEmptyState({
  onPickPrompt,
}: {
  onPickPrompt: ComposerState["pickPrompt"];
}) {
  return (
    <EmptyState
      icon={CommandLineIcon}
      title={<AsciiReveal text={CHAT_COPY.emptyTitle} animate />}
      titleClassName="font-mono text-base font-semibold tracking-tight text-foreground sm:text-lg"
      description={CHAT_COPY.emptyDescription}
      className="max-w-lg"
      action={CHAT_QUICK_PROMPTS.map((item) => (
        <Button
          key={item.label}
          variant="secondary"
          size="sm"
          className="rounded-full px-3.5 font-mono text-caption"
          onClick={() => onPickPrompt(item.prompt)}
        >
          {item.label}
        </Button>
      ))}
    />
  );
}

function PendingCards({
  chat,
  busy,
  onReplyForm,
  onCancelForm,
  onReplyPermission,
}: Pick<
  ChatPageProps,
  "chat" | "busy" | "onReplyForm" | "onCancelForm" | "onReplyPermission"
>) {
  const hasPending =
    chat.pending_forms.length > 0 || chat.pending_permissions.length > 0;
  if (!hasPending) return null;

  return (
    <motion.div
      variants={FADE_UP_VARIANTS}
      initial="hidden"
      animate="visible"
      className="flex max-h-pending w-full shrink-0 flex-col overflow-hidden"
    >
      <ScreenColumn className="flex flex-col gap-3 overflow-y-auto overscroll-contain py-3">
        {chat.pending_forms.map((form) => (
          <FormCard
            key={form.id}
            form={form}
            busy={busy}
            onReply={onReplyForm}
            onCancel={onCancelForm}
          />
        ))}
        {chat.pending_permissions.map((permission: PendingPermission) => (
          <PermissionCard
            key={permission.id}
            permission={permission}
            busy={busy}
            onReply={onReplyPermission}
          />
        ))}
      </ScreenColumn>
    </motion.div>
  );
}

interface ChatComposerProps {
  composer: ComposerState;
  disabled: boolean;
  blockedReason: string | null;
  sending: boolean;
}

function ChatComposer({
  composer,
  disabled,
  blockedReason,
  sending,
}: ChatComposerProps) {
  const { text, setText, textareaRef, canSend, handleSubmit, handleKeyDown } =
    composer;

  return (
    <form onSubmit={handleSubmit} className="shrink-0">
      <ScreenColumn className="pb-safe-bar pt-1.5">
        <div className={COMPOSER_SHELL_CLASS}>
          <Textarea
            ref={textareaRef}
            id="chat-message"
            name="message"
            rows={1}
            value={text}
            maxLength={CHAT_INPUT_CONFIG.maxLength}
            disabled={disabled}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={handleKeyDown}
            enterKeyHint="send"
            autoCapitalize="sentences"
            placeholder={blockedReason ?? CHAT_COPY.inputPlaceholder}
            variant="plain"
            className={COMPOSER_TEXTAREA_CLASS}
            aria-label={CHAT_COPY.inputLabel}
          />
          <Button
            type="submit"
            variant={canSend ? "primary" : "ghost"}
            size="icon"
            aria-label={sending ? CHAT_COPY.sending : CHAT_COPY.send}
            title={CHAT_COPY.send}
            disabled={disabled || !canSend}
          >
            <PaperAirplaneIcon className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </ScreenColumn>
    </form>
  );
}

/** Страница диалога: лента сообщений, карточки форм и текстовый композер. */
export function ChatPage({
  chat,
  busy,
  sending,
  onSend,
  onReplyForm,
  onCancelForm,
  onReplyPermission,
}: ChatPageProps) {
  const blockedReason = getComposerBlockedReason(chat);
  const inputDisabled = busy || blockedReason !== null;
  const composer = useComposer({ disabled: inputDisabled, onSend });

  return (
    <Screen>
      <ScreenBody>
        <ChatMessageList
          messages={chat.messages}
          empty={<ChatEmptyState onPickPrompt={composer.pickPrompt} />}
        />
      </ScreenBody>

      <PendingCards
        chat={chat}
        busy={busy}
        onReplyForm={onReplyForm}
        onCancelForm={onCancelForm}
        onReplyPermission={onReplyPermission}
      />

      <ChatComposer
        composer={composer}
        disabled={inputDisabled}
        blockedReason={blockedReason}
        sending={sending}
      />
    </Screen>
  );
}
