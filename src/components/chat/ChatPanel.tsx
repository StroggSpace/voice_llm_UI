import { AnimatePresence, motion } from "motion/react";
import {
  CommandLineIcon,
  MicrophoneIcon,
  PaperAirplaneIcon,
} from "@heroicons/react/24/outline";
import { CHAT_COPY, CHAT_INPUT_CONFIG, CHAT_QUICK_PROMPTS } from "../../config/chat";
import { useComposer } from "../../hooks/useComposer";
import type { ChatData, PendingPermission } from "../../lib/api";
import { getComposerBlockedReason } from "../../lib/utils/workspace";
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
import { AsciiReveal } from "./AsciiReveal";
import { ChatMessageList } from "./ChatMessageList";
import { FormCard } from "./FormCard";
import { PermissionCard } from "./PermissionCard";

interface ChatPanelProps {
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
  onOpenVoice?: () => void;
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
          className="rounded-full px-3.5 font-mono text-[11px]"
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
  ChatPanelProps,
  "chat" | "busy" | "onReplyForm" | "onCancelForm" | "onReplyPermission"
>) {
  const hasPending =
    chat.pending_forms.length > 0 || chat.pending_permissions.length > 0;
  if (!hasPending) return null;

  return (
    <AnimatePresence initial={false}>
      <motion.div
        key="pending-cards"
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="mx-auto flex max-h-[46%] w-full max-w-3xl shrink-0 flex-col overflow-hidden"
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
    </AnimatePresence>
  );
}

interface ChatComposerProps {
  composer: ComposerState;
  disabled: boolean;
  blockedReason: string | null;
  sending: boolean;
  onOpenVoice?: () => void;
}

function ChatComposer({
  composer,
  disabled,
  blockedReason,
  sending,
  onOpenVoice,
}: ChatComposerProps) {
  const { text, setText, textareaRef, canSend, handleSubmit, handleKeyDown } =
    composer;

  return (
    <form onSubmit={handleSubmit} className="shrink-0">
      <ScreenColumn className="pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1.5">
        <div className="flex items-end gap-2">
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
            <PaperAirplaneIcon className="size-[18px]" aria-hidden="true" />
          </Button>
        </div>
        {onOpenVoice ? (
          <Button
            variant="primary"
            size="iconLg"
            className="shadow-sm"
            aria-label={CHAT_COPY.voiceOpen}
            title={CHAT_COPY.voiceOpen}
            onClick={onOpenVoice}
          >
            <MicrophoneIcon className="size-5" aria-hidden="true" />
          </Button>
        ) : null}
        </div>
      </ScreenColumn>
    </form>
  );
}

/** Экран диалога: лента сообщений, карточки форм и композер с кнопкой голоса. */
export function ChatPanel({
  chat,
  busy,
  sending,
  onSend,
  onReplyForm,
  onCancelForm,
  onReplyPermission,
  onOpenVoice,
}: ChatPanelProps) {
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
        onOpenVoice={onOpenVoice}
      />
    </Screen>
  );
}
