import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@ui-sdk/react/button";
import type { ChatData, PendingPermission } from "../../lib/api";
import { ChatMessageList } from "./ChatMessageList";
import { FormCard } from "./FormCard";
import { PermissionCard } from "./PermissionCard";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  PANEL_CLASS,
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
      <header className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Диалог</h2>
          <p className="truncate text-xs text-muted-foreground">{headerStatus}</p>
        </div>
        {chat.running ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
            отвечает…
          </span>
        ) : hasPendingForm || hasPendingPermission ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
            <span className="size-1.5 rounded-full bg-amber-500" />
            нужно внимание
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            на связи
          </span>
        )}
      </header>

      <ChatMessageList
        messages={chat.messages}
        empty={
          <div className="flex max-w-md flex-col items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-xl text-primary">
              ✦
            </div>
            <div>
              <p className="text-base font-semibold text-foreground">Чем помочь?</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Напишите сообщение или откройте голосовой диалог кнопкой микрофона.
                Простые вопросы ассистент разберёт сам, а для заметок подключит исполнителя.
              </p>
            </div>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              {QUICK_PROMPTS.map((item) => (
                <Button
                  key={item.label}
                  type="button"
                  className={`${BTN_SECONDARY} h-auto rounded-full px-3 py-1.5 text-xs`}
                  onClick={() => pickPrompt(item.prompt)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        }
      />

      {hasPendingForm || hasPendingPermission ? (
        <div className="flex max-h-[48%] flex-col gap-3 overflow-y-auto border-t border-border/70 bg-background/60 p-3 sm:p-4">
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
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="border-t border-border/70 p-3 sm:p-4">
        <div className="rounded-2xl border border-border bg-background/70 p-2 shadow-sm transition focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/20">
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
            placeholder={blockedReason ?? "Напишите сообщение…"}
            className="min-h-[52px] w-full resize-none bg-transparent px-1.5 py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Сообщение ассистенту"
          />
          <div className="flex items-center justify-between gap-2 px-0.5 pb-0.5">
            <span className="hidden text-[11px] text-muted-foreground sm:block">
              Enter — отправить · Shift+Enter — перенос строки
            </span>
            <div className="ml-auto flex items-center gap-1.5">
              {onOpenVoice ? (
                <Button
                  type="button"
                  aria-label="Открыть голосовой диалог"
                  title="Голосовой диалог"
                  onClick={onOpenVoice}
                  className={`${BTN_SECONDARY} size-9 shrink-0 rounded-xl p-0`}
                >
                  <MicIcon />
                </Button>
              ) : null}
              <Button
                type="submit"
                className={`${BTN_PRIMARY} h-9 shrink-0 rounded-xl px-3.5`}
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
