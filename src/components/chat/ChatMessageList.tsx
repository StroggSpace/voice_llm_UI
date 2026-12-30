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
        className={`flex flex-1 min-h-0 items-center justify-center p-6 text-center text-sm text-muted-foreground ${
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
      className={`flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 ${className ?? ""}`}
    >
      {messages.map((message, index) => {
        const isUser = message.role === "user";
        return (
          <div
            key={message.id ?? `${message.role}-${index}`}
            className={`flex flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                isUser
                  ? "rounded-br-md bg-primary text-primary-foreground"
                  : "rounded-bl-md bg-secondary text-secondary-foreground"
              }`}
            >
              {message.text}
            </div>
            {message.created ? (
              <span className="px-1 text-[11px] text-muted-foreground">
                {formatTimestamp(message.created)}
              </span>
            ) : null}
          </div>
        );
      })}
      <div aria-hidden="true" />
    </div>
  );
}
