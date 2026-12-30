import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import type { FormEvent } from "react";
import { FORM_COPY } from "../../config/forms";
import { useFormCard } from "../../hooks/useFormCard";
import type { PendingForm } from "../../lib/api";
import { Button, Card, FieldError } from "../ui";
import { FormFieldControl } from "./FormFieldControl";

interface FormCardProps {
  form: PendingForm;
  busy: boolean;
  onReply: (formId: string, answer: Record<string, unknown>) => Promise<boolean>;
  onCancel: (formId: string) => Promise<void>;
}

function FormHeader({ form }: { form: PendingForm }) {
  const isQuestion =
    typeof form.metadata?.kind === "string" && form.metadata.kind === "question";
  const total = form.fields.length;
  const title = isQuestion
    ? FORM_COPY.questionTitle
    : form.title || FORM_COPY.formTitle;
  return (
    <div className="mb-4 flex items-start gap-2.5">
      <span className="mt-0.5 flex size-icon-lg shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
        <QuestionMarkCircleIcon className="size-icon-sm" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold leading-snug">
          {title}
          {total > 1 ? FORM_COPY.multipleSuffix : ""}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {FORM_COPY.intro(total)}
        </p>
      </div>
    </div>
  );
}

/** Карточка уточняющих вопросов (OpenCode form.question) для ответа из чата. */
export function FormCard({ form, busy, onReply, onCancel }: FormCardProps) {
  const {
    state,
    validationError,
    displayError,
    setSingle,
    setCustom,
    toggleMulti,
    submit,
  } = useFormCard(form, busy, onReply);
  const total = form.fields.length;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card variant="accent" padding="md">
        <FormHeader form={form} />

      <div className="flex flex-col gap-4">
        {form.fields.map((field, index) => (
          <FormFieldControl
            key={field.key}
            formId={form.id}
            field={field}
            index={index}
            total={total}
            state={state}
            busy={busy}
            setSingle={setSingle}
            setCustom={setCustom}
            toggleMulti={toggleMulti}
          />
        ))}
      </div>

      {validationError ? (
        <FieldError className="mt-3">{displayError}</FieldError>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => void onCancel(form.id)}
        >
          {FORM_COPY.cancel}
        </Button>
          <Button type="submit" variant="primary" disabled={busy} loading={busy}>
            {busy ? FORM_COPY.sending : FORM_COPY.reply}
          </Button>
        </div>
      </Card>
    </form>
  );
}
