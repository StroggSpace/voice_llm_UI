import { useEffect, useRef, type ReactNode } from "react";
import type { ChatMessage } from "../../lib/api";
import { formatTimestamp } from "./styles";

interface ChatMessageListProps {
  messages: ChatMessage[];
  empty?: ReactNode;
  className?: string;
}

/** Прокручиваемый список сообщений с автоскроллом к последнему. */
export function ChatMessageList({ messages, empty, className }: ChatMessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const last = messages.length > 0 ? messages[messages.length - 1] : undefined;
  const lastKey = last ? `${last.id ?? ""}:${last.text}` : "";

  useEffect(() => {
    const element = containerRef.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages.length, lastKey]);

  if (messages.length === 0 && empty) {
    return (
      <div
        className={`flex min-h-0 flex-1 items-center justify-center p-6 text-center text-sm text-muted-foreground ${
          className ?? ""
        }`}
      >
        {empty}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 sm:px-5 ${className ?? ""}`}
    >
      {messages.map((message, index) => {
        const isUser = message.role === "user";
        return (
          <div
            key={message.id ?? `${message.role}-${index}`}
            className={`flex items-end gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
          >
            {!isUser ? (
              <span
                aria-hidden="true"
                className="mb-4 flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-[11px] font-semibold text-primary"
              >
                ✦
              </span>
            ) : null}
            <div
              className={`flex max-w-[86%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`whitespace-pre-wrap break-words px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                  isUser
                    ? "rounded-2xl rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-2xl rounded-bl-md border border-border/70 bg-card text-card-foreground"
                }`}
              >
                {message.text}
              </div>
              {message.created ? (
                <span className="px-1 text-[11px] text-muted-foreground/80">
                  {formatTimestamp(message.created)}
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
      <div aria-hidden="true" />
    </div>
  );
}
