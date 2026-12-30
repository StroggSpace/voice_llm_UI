import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import type { ChatMessage } from "../../lib/api";
import { AsciiReveal } from "./AsciiReveal";
import { formatTimestamp } from "./styles";

interface ChatMessageListProps {
  messages: ChatMessage[];
  empty?: ReactNode;
  className?: string;
}

const STICK_THRESHOLD_PX = 28;
const USER_INTENT_TTL_MS = 240;

/** Прокручиваемый список сообщений с автоскроллом к последнему. */
export function ChatMessageList({ messages, empty, className }: ChatMessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const userIntentRef = useRef(false);
  const pointerDownRef = useRef(false);
  const intentTimerRef = useRef<number | null>(null);
  const [showJump, setShowJump] = useState(false);
  const [initialIds] = useState(
    () => new Set(messages.map((message) => message.id).filter((id): id is string => Boolean(id))),
  );
  const [initialCount] = useState(messages.length);
  const hasMessages = messages.length > 0;
  const last = messages.length > 0 ? messages[messages.length - 1] : undefined;
  const lastKey = last ? `${last.id ?? ""}:${last.text}` : "";

  const scrollToBottom = useCallback(() => {
    const element = containerRef.current;
    if (!element) return;
    element.scrollTop = element.scrollHeight;
  }, []);

  const scheduleIntentClear = useCallback(() => {
    if (intentTimerRef.current !== null) {
      window.clearTimeout(intentTimerRef.current);
    }
    intentTimerRef.current = window.setTimeout(() => {
      if (pointerDownRef.current) return;
      userIntentRef.current = false;
      intentTimerRef.current = null;
    }, USER_INTENT_TTL_MS);
  }, []);

  const markUserIntent = useCallback(() => {
    userIntentRef.current = true;
    if (!pointerDownRef.current) {
      scheduleIntentClear();
    }
  }, [scheduleIntentClear]);

  useEffect(() => {
    if (!hasMessages) return;
    const element = containerRef.current;
    if (!element) return;

    const beginPointer = () => {
      pointerDownRef.current = true;
      userIntentRef.current = true;
      if (intentTimerRef.current !== null) {
        window.clearTimeout(intentTimerRef.current);
        intentTimerRef.current = null;
      }
    };
    const endPointer = () => {
      pointerDownRef.current = false;
      scheduleIntentClear();
    };

    const observer = new ResizeObserver(() => {
      if (stickRef.current) {
        scrollToBottom();
      }
    });
    observer.observe(element);

    element.addEventListener("wheel", markUserIntent, { passive: true });
    element.addEventListener("touchstart", markUserIntent, { passive: true });
    element.addEventListener("touchmove", markUserIntent, { passive: true });
    element.addEventListener("pointerdown", beginPointer, { passive: true });
    window.addEventListener("pointerup", endPointer, { passive: true });
    window.addEventListener("pointercancel", endPointer, { passive: true });

    return () => {
      observer.disconnect();
      element.removeEventListener("wheel", markUserIntent);
      element.removeEventListener("touchstart", markUserIntent);
      element.removeEventListener("touchmove", markUserIntent);
      element.removeEventListener("pointerdown", beginPointer);
      window.removeEventListener("pointerup", endPointer);
      window.removeEventListener("pointercancel", endPointer);
      if (intentTimerRef.current !== null) {
        window.clearTimeout(intentTimerRef.current);
        intentTimerRef.current = null;
      }
      pointerDownRef.current = false;
      userIntentRef.current = false;
    };
  }, [hasMessages, markUserIntent, scheduleIntentClear, scrollToBottom]);

  useEffect(() => {
    if (!stickRef.current) return;
    scrollToBottom();
  }, [messages.length, lastKey, hasMessages, scrollToBottom]);

  const handleScroll = () => {
    const element = containerRef.current;
    if (!element) return;
    if (userIntentRef.current && !pointerDownRef.current) {
      scheduleIntentClear();
    }
    const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
    const atBottom = distance <= STICK_THRESHOLD_PX;
    if (atBottom) {
      stickRef.current = true;
      setShowJump(false);
    } else if (userIntentRef.current) {
      stickRef.current = false;
      setShowJump(true);
    }
  };

  const handleJump = () => {
    stickRef.current = true;
    setShowJump(false);
    scrollToBottom();
  };

  if (!hasMessages && empty) {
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
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className={`flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4 [overflow-anchor:none] sm:px-5 ${
          className ?? ""
        }`}
      >
        {messages.map((message, index) => {
          const isUser = message.role === "user";
          const isFreshAssistant =
            !isUser &&
            (message.id ? !initialIds.has(message.id) : index >= initialCount);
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
                className={`flex max-w-[86%] flex-col gap-1 ${
                  isUser ? "items-end" : "items-start"
                }`}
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
      {showJump ? (
        <button
          type="button"
          onClick={handleJump}
          className="absolute bottom-3 right-4 z-10 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border/80 bg-card/95 px-3.5 py-2 text-xs font-medium text-foreground shadow-lg backdrop-blur transition hover:bg-secondary sm:right-5"
        >
          <span aria-hidden="true">↓</span>
          Вниз
        </button>
      ) : null}
    </div>
  );
}
