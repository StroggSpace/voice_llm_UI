import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

interface UseComposerOptions {
  disabled: boolean;
  onSend: (text: string) => Promise<boolean>;
}

/** Ввод, отправка и фокус сообщения в композере чата. */
export function useComposer({ disabled, onSend }: UseComposerOptions) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!disabled) {
      textareaRef.current?.focus();
    }
  }, [disabled]);

  const submit = async () => {
    const value = text.trim();
    if (!value || disabled) return;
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
    if (disabled) return;
    setText(prompt);
    textareaRef.current?.focus();
  };

  return {
    text,
    setText,
    textareaRef,
    canSend: !disabled && text.trim().length > 0,
    handleSubmit,
    handleKeyDown,
    pickPrompt,
  };
}
