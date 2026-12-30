import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowDownIcon } from "@heroicons/react/24/outline";
import { CHAT_COPY } from "../../config/chat";
import { FADE_UP_VARIANTS } from "../../config/motion";
import { useChatAutoScroll } from "../../hooks/useChatAutoScroll";
import type { ChatMessage } from "../../lib/api";
import { cn } from "../../lib/utils/cn";
import { formatTimestamp } from "../../lib/utils/format";
import { Button, CHAT_SCROLL_CLASS, MESSAGE_BUBBLE_ASSISTANT, MESSAGE_BUBBLE_BASE, MESSAGE_BUBBLE_USER } from "../ui";
import { AsciiReveal } from "./AsciiReveal";

interface ChatMessageListProps {
  messages: ChatMessage[];
  empty?: ReactNode;
  className?: string;
}

function ChatMessageRow({
  message,
  index,
  isFreshAssistant,
}: {
  message: ChatMessage;
  index: number;
  isFreshAssistant: (message: ChatMessage, index: number) => boolean;
}) {
  const isUser = message.role === "user";
  return (
    <motion.div
      variants={FADE_UP_VARIANTS}
      initial="hidden"
      animate="visible"
      className={cn("flex items-end gap-2.5", isUser ? "flex-row-reverse" : "flex-row")}
    >
      {!isUser ? (
        <span
          aria-hidden="true"
          className="mb-4 flex size-icon-lg shrink-0 items-center justify-center rounded-badge border border-primary/30 bg-primary/10 font-mono text-caption font-semibold text-primary"
        >
          {CHAT_COPY.assistantBadge}
        </span>
      ) : null}
      <div
        className={cn(
          "flex max-w-bubble flex-col gap-1",
          isUser ? "items-end" : "items-start",
        )}
      >
        <div
          className={cn(
            MESSAGE_BUBBLE_BASE,
            isUser ? MESSAGE_BUBBLE_USER : MESSAGE_BUBBLE_ASSISTANT,
          )}
        >
          {isUser ? (
            message.text
          ) : (
            <AsciiReveal
              text={message.text}
              animate={isFreshAssistant(message, index)}
            />
          )}
        </div>
        {message.created ? (
          <span className="px-1 font-mono text-2xs text-muted-foreground/80">
            {formatTimestamp(message.created)}
          </span>
        ) : null}
      </div>
    </motion.div>
  );
}

function ChatJumpButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={onClick}
      className="absolute bottom-3 right-4 z-10 min-h-control-sm rounded-full px-3.5 shadow-lg backdrop-blur sm:right-5"
    >
      <ArrowDownIcon className="size-icon-xs" aria-hidden="true" />
      {CHAT_COPY.jumpDown}
    </Button>
  );
}

/** Прокручиваемый список сообщений с умным автоскроллом к последнему. */
export function ChatMessageList({ messages, empty, className }: ChatMessageListProps) {
  const {
    containerRef,
    hasMessages,
    showJump,
    handleScroll,
    handleJump,
    isFreshAssistant,
  } = useChatAutoScroll(messages);

  if (!hasMessages && empty) {
    return (
      <div
        className={cn(
          "flex min-h-0 flex-1 items-center justify-center p-6 text-center text-sm text-muted-foreground",
          className,
        )}
      >
        {empty}
      </div>
    );
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className={cn(CHAT_SCROLL_CLASS, className)}
      >
        {messages.map((message, index) => (
          <ChatMessageRow
            key={message.id ?? `${message.role}-${index}`}
            message={message}
            index={index}
            isFreshAssistant={isFreshAssistant}
          />
        ))}
        <div aria-hidden="true" />
      </div>
      {showJump ? <ChatJumpButton onClick={handleJump} /> : null}
    </div>
  );
}
