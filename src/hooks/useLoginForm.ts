import { useState, type FormEvent } from "react";
import { LOGIN_COPY } from "../config/auth";
import { login } from "../lib/api";

/** Форма входа по коду доступа. */
export function useLoginForm(onSuccess: () => void) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!code || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const ok = await login(code);
      if (!ok) {
        setError(LOGIN_COPY.invalidCode);
        setCode("");
        return;
      }
      onSuccess();
    } catch {
      setError(LOGIN_COPY.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    code,
    setCode,
    error,
    submitting,
    handleSubmit,
  };
}
