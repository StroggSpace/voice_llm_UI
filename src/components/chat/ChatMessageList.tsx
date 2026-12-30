import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import type { ChatMessage } from "../../lib/api";
import { AsciiReveal } from "./AsciiReveal";
import { formatTimestamp } from "./styles";

interface ChatMessageListProps {
  messages: ChatMessage[];
  empty?: ReactNode;
  className?: string;
}

/** Прокручиваемый список сообщений с автоскроллом к последнему. */
export function ChatMessageList({ messages, empty, className }: ChatMessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [initialIds] = useState(
    () => new Set(messages.map((message) => message.id).filter((id): id is string => Boolean(id))),
  );
  const [initialCount] = useState(messages.length);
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
      className={`flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5 ${className ?? ""}`}
    >
      {messages.map((message, index) => {
        const isUser = message.role === "user";
        const isFreshAssistant =
          !isUser &&
          (message.id
            ? !initialIds.has(message.id)
            : index >= initialCount);
        return (
          <motion.div
            key={message.id ?? `${message.role}-${index}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`flex items-end gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
          >
            {!isUser ? (
              <span
                aria-hidden="true"
                className="mb-4 flex size-6 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/10 font-mono text-[11px] font-semibold text-primary"
              >
                &gt;
              </span>
            ) : null}
            <div
              className={`flex max-w-[86%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`whitespace-pre-wrap break-words px-3.5 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? "rounded-lg rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-lg rounded-bl-sm border border-border/80 bg-background/40 text-card-foreground"
                }`}
              >
                {!isUser ? (
                  <AsciiReveal text={message.text} animate={isFreshAssistant} />
                ) : (
                  message.text
                )}
              </div>
              {message.created ? (
                <span className="px-1 font-mono text-[10px] text-muted-foreground/80">
                  {formatTimestamp(message.created)}
                </span>
              ) : null}
            </div>
          </motion.div>
        );
      })}
      <div aria-hidden="true" />
    </div>
  );
}
