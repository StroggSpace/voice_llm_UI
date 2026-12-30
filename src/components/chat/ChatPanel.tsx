import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { ChatData, PendingPermission } from "../../lib/api";
import { ChatMessageList } from "./ChatMessageList";
import { FormCard } from "./FormCard";
import { PermissionCard } from "./PermissionCard";
import { BTN_PRIMARY, CARD_CLASS, INPUT_CLASS } from "./styles";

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
}

/** Центральная панель общего чата с оркестратором + формы и permission-карточки. */
export function ChatPanel({
  chat,
  busy,
  sending,
  onSend,
  onReplyForm,
  onCancelForm,
  onReplyPermission,
}: ChatPanelProps) {
  const [text, setText] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const hasPendingForm = chat.pending_forms.length > 0;
  const hasPendingPermission = chat.pending_permissions.length > 0;
  const blockedReason = hasPendingForm
    ? "Сначала ответьте на уточняющий вопрос ниже."
    : hasPendingPermission
      ? "Сначала подтвердите или отклоните действие ниже."
      : chat.running
        ? "Ассистент отвечает…"
        : null;
  const inputDisabled = busy || blockedReason !== null;

  useEffect(() => {
    if (formRef.current && blockedReason === null) {
      // фокус возвращаем только когда ввод снова доступен
      formRef.current.querySelector<HTMLTextAreaElement>("textarea")?.focus();
    }
  }, [blockedReason]);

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

  return (
    <section className={CARD_CLASS}>
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Общий чат</h2>
          <p className="truncate text-xs text-muted-foreground">
            {blockedReason ?? "Оркестратор: голосовые задачи и ответы"}
          </p>
        </div>
        {chat.running ? (
          <span className="shrink-0 animate-pulse rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            отвечает…
          </span>
        ) : null}
      </header>

      <ChatMessageList
        messages={chat.messages}
        empty={
          <p className="max-w-sm">
            Напишите сообщение — ассистент ответит здесь же. Простые вопросы он
            разберёт сам, а для задач с заметками подключит исполнителя.
          </p>
        }
      />

      {hasPendingForm || hasPendingPermission ? (
        <div className="flex max-h-[50%] flex-col gap-3 overflow-y-auto border-t border-border bg-background/60 p-3">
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

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="flex items-end gap-2 border-t border-border p-3"
      >
        <textarea
          rows={2}
          value={text}
          maxLength={8000}
          disabled={inputDisabled}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            blockedReason ?? "Напишите сообщение… (Enter — отправить, Shift+Enter — перенос)"
          }
          className={`${INPUT_CLASS} min-h-[44px] flex-1 resize-none`}
          aria-label="Сообщение ассистенту"
        />
        <button
          type="submit"
          className={`${BTN_PRIMARY} h-[44px] shrink-0`}
          disabled={inputDisabled || !text.trim()}
        >
          {sending ? "Отправка…" : "Отправить"}
        </button>
      </form>
    </section>
  );
}
