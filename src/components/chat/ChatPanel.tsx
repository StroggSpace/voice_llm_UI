import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@ui-sdk/react/button";
import type { ChatData, PendingPermission } from "../../lib/api";
import { AsciiReveal } from "./AsciiReveal";
import { ChatMessageList } from "./ChatMessageList";
import { FormCard } from "./FormCard";
import { PermissionCard } from "./PermissionCard";
import { BTN_SECONDARY } from "./styles";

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

const QUICK_PROMPTS = [
  { label: "Что в заметках?", prompt: "Что сейчас есть в заметках?" },
  { label: "Найти в архиве", prompt: "Найди в архиве " },
  { label: "Создать заметку", prompt: "Создай заметку " },
];

function SendIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
    </svg>
  );
}

/** Экран диалога: полноэкранная лента сообщений и композер с кнопкой голоса. */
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
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasPendingForm = chat.pending_forms.length > 0;
  const hasPendingPermission = chat.pending_permissions.length > 0;
  const blockedReason = hasPendingForm
    ? "Сначала ответьте на уточняющий вопрос."
    : hasPendingPermission
      ? "Сначала подтвердите или отклоните действие."
      : chat.running
        ? "Ассистент отвечает…"
        : null;
  const inputDisabled = busy || blockedReason !== null;

  useEffect(() => {
    if (!inputDisabled) {
      textareaRef.current?.focus();
    }
  }, [inputDisabled]);

  const submit = async () => {
    const value = text.trim();
    if (!value || inputDisabled) return;
    const ok = await onSend(value);
    if (ok) setText("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void submit();
    }
  };

  const pickPrompt = (prompt: string) => {
    if (inputDisabled) return;
    setText(prompt);
    textareaRef.current?.focus();
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col">
        <ChatMessageList
          messages={chat.messages}
          empty={
            <div className="flex max-w-lg flex-col items-center gap-4">
              <div className="relative flex size-16 items-center justify-center rounded-2xl border border-border/80 bg-card/60">
                <div className="blueprint-dots absolute inset-0 opacity-50" />
                <span className="relative font-mono text-xl text-primary">&gt;_</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <p className="font-mono text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  <AsciiReveal text="ЧЕМ ПОМОЧЬ?" animate />
                </p>
                <p className="mx-auto max-w-md text-sm text-muted-foreground">
                  Напишите сообщение или включите голосовой диалог. Простые вопросы
                  ассистент разберёт сам, а для заметок подключит исполнителя.
                </p>
              </div>
              <div className="mt-1 flex flex-wrap justify-center gap-2">
                {QUICK_PROMPTS.map((item) => (
                  <Button
                    key={item.label}
                    type="button"
                    className={`${BTN_SECONDARY} h-auto min-h-10 rounded-full px-3.5 py-1.5 font-mono text-[11px]`}
                    onClick={() => pickPrompt(item.prompt)}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>
          }
        />
      </div>

      <AnimatePresence initial={false}>
        {hasPendingForm || hasPendingPermission ? (
          <motion.div
            key="pending-cards"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mx-auto flex max-h-[46%] w-full max-w-3xl flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-3 sm:px-6"
          >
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
          </motion.div>
        ) : null}
      </AnimatePresence>

      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1.5 sm:px-6"
      >
        <div className="flex items-end gap-2">
          <div className="flex min-h-[52px] flex-1 items-end gap-1 rounded-[28px] border border-border/80 bg-card/90 p-1.5 pl-3 shadow-sm transition focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/15">
            <textarea
              ref={textareaRef}
              id="chat-message"
              name="message"
              rows={1}
              value={text}
              maxLength={8000}
              disabled={inputDisabled}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={handleKeyDown}
              enterKeyHint="send"
              autoCapitalize="sentences"
              placeholder={blockedReason ?? "Спросите ассистента…"}
              className="max-h-32 min-h-10 w-full resize-none overflow-y-auto bg-transparent py-2.5 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              aria-label="Сообщение ассистенту"
            />
            <Button
              type="submit"
              aria-label={sending ? "Отправка" : "Отправить"}
              title="Отправить"
              className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full border-0 p-0 transition ${
                inputDisabled || !text.trim()
                  ? "bg-transparent text-muted-foreground"
                  : "bg-primary text-primary-foreground hover:opacity-90"
              }`}
              disabled={inputDisabled || !text.trim()}
            >
              <SendIcon />
            </Button>
          </div>
          {onOpenVoice ? (
            <Button
              type="button"
              aria-label="Голосовой диалог"
              title="Голосовой диалог"
              onClick={onOpenVoice}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-0 bg-primary p-0 text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <MicIcon />
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
