import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@ui-sdk/react/button";
import type { ChatData, PendingPermission } from "../../lib/api";
import { AsciiReveal } from "./AsciiReveal";
import { ChatMessageList } from "./ChatMessageList";
import { FormCard } from "./FormCard";
import { PermissionCard } from "./PermissionCard";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  PANEL_CLASS,
  SECTION_LABEL,
} from "./styles";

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
  { label: "Найди в архиве", prompt: "Найди в архиве " },
  { label: "Создай заметку", prompt: "Создай заметку " },
];

function SendIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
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
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
    </svg>
  );
}

/** Центральная панель диалога с оркестратором + формы и permission-карточки. */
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

  const headerStatus = blockedReason ?? "Онлайн";

  return (
    <section className={PANEL_CLASS}>
      <header className="flex items-center justify-between gap-2 border-b border-border/80 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className={SECTION_LABEL}>02 /</span>
            <h2 className="text-sm font-semibold tracking-tight">Диалог</h2>
          </div>
          <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
            {headerStatus}
          </p>
        </div>
        {chat.running ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-primary">
            <span className="size-1.5 animate-pulse rounded-[1px] bg-primary" />
            processing
          </span>
        ) : hasPendingForm || hasPendingPermission ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-300">
            <span className="size-1.5 rounded-[1px] bg-amber-500" />
            attention
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <span className="size-1.5 rounded-[1px] bg-emerald-500" />
            online
          </span>
        )}
      </header>

      <ChatMessageList
        messages={chat.messages}
        empty={
          <div className="flex max-w-lg flex-col items-center gap-4">
            <div className="relative flex size-16 items-center justify-center rounded-lg border border-border/80 bg-background/50">
              <div className="blueprint-dots absolute inset-0 opacity-50" />
              <span className="relative font-mono text-xl text-primary">&gt;_</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="font-mono text-base font-semibold tracking-tight text-foreground sm:text-lg">
                <AsciiReveal text="ЧЕМ ПОМОЧЬ?" animate />
              </p>
              <p className="mx-auto max-w-md text-sm text-muted-foreground">
                Напишите сообщение или откройте голосовой диалог кнопкой микрофона.
                Простые вопросы ассистент разберёт сам, а для заметок подключит исполнителя.
              </p>
            </div>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              {QUICK_PROMPTS.map((item) => (
                <Button
                  key={item.label}
                  type="button"
                  className={`${BTN_SECONDARY} h-auto rounded-md px-3 py-1.5 font-mono text-[11px]`}
                  onClick={() => pickPrompt(item.prompt)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        }
      />

      <AnimatePresence initial={false}>
        {hasPendingForm || hasPendingPermission ? (
          <motion.div
            key="pending-cards"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex max-h-[48%] flex-col gap-3 overflow-y-auto overscroll-contain border-t border-border/80 bg-background/50 p-3 sm:p-4"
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

      <form onSubmit={handleSubmit} className="border-t border-border/80 p-3 sm:p-4">
        <div className="rounded-lg border border-border bg-background/60 p-2 transition focus-within:border-ring/70 focus-within:ring-2 focus-within:ring-ring/20">
          <textarea
            ref={textareaRef}
            id="chat-message"
            name="message"
            rows={2}
            value={text}
            maxLength={8000}
            disabled={inputDisabled}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={handleKeyDown}
            enterKeyHint="send"
            autoCapitalize="sentences"
            placeholder={blockedReason ?? "Напишите сообщение…"}
            className="min-h-[52px] w-full resize-none bg-transparent px-1.5 py-1.5 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            aria-label="Сообщение ассистенту"
          />
          <div className="flex items-center justify-between gap-2 px-0.5 pb-0.5">
            <span className="hidden font-mono text-[10px] uppercase tracking-wide text-muted-foreground sm:block">
              Enter — отправить · Shift+Enter — перенос
            </span>
            <div className="ml-auto flex items-center gap-1.5">
              {onOpenVoice ? (
                <Button
                  type="button"
                  aria-label="Открыть голосовой диалог"
                  title="Голосовой диалог"
                  onClick={onOpenVoice}
                  className={`${BTN_SECONDARY} size-11 shrink-0 rounded-lg p-0`}
                >
                  <MicIcon />
                </Button>
              ) : null}
              <Button
                type="submit"
                className={`${BTN_PRIMARY} h-11 shrink-0 rounded-lg px-3.5`}
                disabled={inputDisabled || !text.trim()}
              >
                {sending ? "Отправка…" : "Отправить"}
                <SendIcon />
              </Button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
