import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { CHAT_SCROLL_CONFIG } from "../config/chat";
import type { ChatMessage } from "../lib/api";

/** Прилипающий к низу автоскролл чата с учётом жестов пользователя и клавиатуры. */
export function useChatAutoScroll(messages: ChatMessage[]) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const userIntentRef = useRef(false);
  const pointerDownRef = useRef(false);
  const intentTimerRef = useRef<number | null>(null);
  const [showJump, setShowJump] = useState(false);
  const [initialIds] = useState(
    () =>
      new Set(
        messages
          .map((message) => message.id)
          .filter((id): id is string => Boolean(id)),
      ),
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
    }, CHAT_SCROLL_CONFIG.userIntentTtlMs);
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
    const atBottom = distance <= CHAT_SCROLL_CONFIG.stickThresholdPx;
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

  const isFreshAssistant = useCallback(
    (message: ChatMessage, index: number) =>
      message.role === "assistant" &&
      (message.id ? !initialIds.has(message.id) : index >= initialCount),
    [initialIds, initialCount],
  );

  return {
    containerRef,
    hasMessages,
    showJump,
    handleScroll,
    handleJump,
    isFreshAssistant,
  };
}
