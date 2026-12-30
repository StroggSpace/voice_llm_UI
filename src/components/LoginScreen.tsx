import { KeyIcon } from "@heroicons/react/24/outline";
import { APP_CONFIG } from "../config/app";
import { LOGIN_COPY } from "../config/auth";
import { useLoginForm } from "../hooks/useLoginForm";
import {
  Button,
  Card,
  Field,
  FieldError,
  FieldLabel,
  Input,
  SectionLabel,
} from "./ui";
import { ThemeCycleButton } from "./ThemeCycleButton";

interface LoginScreenProps {
  onSuccess: () => void;
}

/** Экран входа по коду доступа; сессия хранится в HttpOnly cookie. */
export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const { code, setCode, error, submitting, handleSubmit } = useLoginForm(onSuccess);

  return (
    <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto overscroll-contain bg-background px-page pb-safe-page pt-safe-page text-foreground">
      <div className="absolute right-4 top-safe-menu">
        <ThemeCycleButton />
      </div>

      <Card padding="lg" className="w-full max-w-sm shadow-xl">
        <div className="mb-5 flex items-center gap-3">
          <img
            src={APP_CONFIG.iconSrc}
            alt=""
            className="size-control rounded-card border border-border/70"
          />
          <div className="min-w-0">
            <SectionLabel>{LOGIN_COPY.eyebrow}</SectionLabel>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">
              {LOGIN_COPY.title}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {LOGIN_COPY.description}
            </p>
          </div>
        </div>

        <form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
          <Field name="access_code" id="access-code">
            <FieldLabel>{LOGIN_COPY.codeLabel}</FieldLabel>
            <Input
              id="access-code"
              name="code"
              type="password"
              autoComplete="current-password"
              autoFocus
              required
              value={code}
              disabled={submitting}
              onChange={(event) => setCode(event.target.value)}
              aria-invalid={error ? true : undefined}
            />
            {error ? <FieldError>{error}</FieldError> : null}
          </Field>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
            disabled={!code}
          >
            <KeyIcon className="size-icon-sm" aria-hidden="true" />
            {LOGIN_COPY.submit}
          </Button>
        </form>
      </Card>
    </main>
  );
}
