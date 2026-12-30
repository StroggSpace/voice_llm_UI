import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from "@pipecat-ai/voice-ui-kit";
import { login } from "../lib/api";
import { ThemeMenu } from "./ThemeMenu";

interface LoginScreenProps {
  onSuccess: () => void;
}

/** Экран входа по коду доступа; сессия хранится в HttpOnly cookie. */
export function LoginScreen({ onSuccess }: LoginScreenProps) {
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
        setError("Неверный код доступа");
        setCode("");
        return;
      }
      onSuccess();
    } catch {
      setError("Не удалось связаться с сервером. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto overscroll-contain bg-background px-4 pb-[max(2.5rem,calc(env(safe-area-inset-bottom)+1.5rem))] pt-[max(2.5rem,calc(env(safe-area-inset-top)+1.5rem))] text-foreground">
      <div className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))]">
        <ThemeMenu />
      </div>

      <Card size="lg" shadow="long" className="w-full max-w-sm">
        <CardHeader>
          <div className="mb-3 flex items-center gap-3">
            <img src="/icons/icon-192.png" alt="" className="size-10 rounded-xl" />
            <div>
              <CardTitle>Голосовой ассистент</CardTitle>
              <CardDescription>Введите код доступа</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
            <input
              type="text"
              name="username"
              autoComplete="username"
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
            />
            <label className="flex flex-col gap-2 text-sm font-medium" htmlFor="access-code">
              Код доступа
            </label>
            <Input
              id="access-code"
              name="code"
              type="password"
              size="lg"
              autoComplete="current-password"
              autoFocus
              required
              value={code}
              disabled={submitting}
              onChange={(event) => setCode(event.target.value)}
              aria-invalid={error ? true : undefined}
            />
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" size="lg" isFullWidth isLoading={submitting} disabled={!code}>
              Войти
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
