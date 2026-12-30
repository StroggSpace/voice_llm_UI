import { useState, type FormEvent } from "react";
import { Button } from "@ui-sdk/react/button";
import type { FormField, PendingForm } from "../../lib/api";
import { BTN_PRIMARY, BTN_SECONDARY, INPUT_CLASS } from "./styles";

interface FormCardProps {
  form: PendingForm;
  busy: boolean;
  onReply: (formId: string, answer: Record<string, unknown>) => Promise<boolean>;
  onCancel: (formId: string) => Promise<void>;
}

interface FormState {
  single: Record<string, string>;
  multi: Record<string, string[]>;
  custom: Record<string, string>;
}

function fieldLabel(field: FormField): string {
  const title = (field.title ?? "").trim();
  const description = (field.description ?? "").trim();
  if (title && description && !description.toLowerCase().includes(title.toLowerCase())) {
    return `${title}: ${description}`;
  }
  return description || title || field.key;
}

function initialFormState(fields: FormField[]): FormState {
  const single: Record<string, string> = {};
  const multi: Record<string, string[]> = {};
  const custom: Record<string, string> = {};

  for (const field of fields) {
    custom[field.key] = "";
    if (field.type === "multiselect") {
      multi[field.key] = Array.isArray(field.default)
        ? field.default.map((item) => String(item))
        : [];
    } else if (field.type === "boolean") {
      single[field.key] =
        typeof field.default === "boolean" ? (field.default ? "true" : "false") : "";
    } else if (field.options && field.options.length > 0) {
      single[field.key] = typeof field.default === "string" ? field.default : "";
    } else {
      single[field.key] =
        field.default !== undefined && field.default !== null ? String(field.default) : "";
    }
  }
  return { single, multi, custom };
}

function buildAnswer(form: PendingForm, state: FormState): { answer?: Record<string, unknown>; error?: string } {
  const answer: Record<string, unknown> = {};

  for (const field of form.fields) {
    const label = fieldLabel(field);
    if (field.type === "external") continue;

    if (field.type === "multiselect") {
      const selected = state.multi[field.key] ?? [];
      const customValue = (state.custom[field.key] ?? "").trim();
      if (selected.length > 0) {
        answer[field.key] = selected;
      } else if (customValue) {
        answer[field.key] = [customValue];
      } else {
        return { error: `Выберите вариант: ${label}` };
      }
      continue;
    }

    if (field.options && field.options.length > 0) {
      const customValue = (state.custom[field.key] ?? "").trim();
      const selected = state.single[field.key] ?? "";
      const value = customValue || selected;
      if (!value) {
        return { error: `Выберите вариант или введите ответ: ${label}` };
      }
      answer[field.key] = value;
      continue;
    }

    if (field.type === "boolean") {
      const value = state.single[field.key] ?? "";
      if (value !== "true" && value !== "false") {
        return { error: `Выберите «Да» или «Нет»: ${label}` };
      }
      answer[field.key] = value === "true";
      continue;
    }

    if (field.type === "number" || field.type === "integer") {
      const raw = (state.single[field.key] ?? "").trim().replace(",", ".");
      if (!raw) return { error: `Введите число: ${label}` };
      const value = Number(raw);
      if (!Number.isFinite(value)) return { error: `Нужно число: ${label}` };
      if (field.type === "integer" && !Number.isInteger(value)) {
        return { error: `Нужно целое число: ${label}` };
      }
      answer[field.key] = value;
      continue;
    }

    const text = (state.single[field.key] ?? "").trim();
    if (!text) return { error: `Введите ответ: ${label}` };
    answer[field.key] = text;
  }

  return { answer };
}

/** Карточка уточняющих вопросов (OpenCode form.question) для ответа из чата. */
export function FormCard({ form, busy, onReply, onCancel }: FormCardProps) {
  const [state, setState] = useState<FormState>(() => initialFormState(form.fields));
  const [validationError, setValidationError] = useState<string | null>(null);
  const isQuestion =
    typeof form.metadata?.kind === "string" && form.metadata.kind === "question";

  const total = form.fields.length;

  const setSingle = (key: string, value: string) => {
    setValidationError(null);
    setState((prev) => ({ ...prev, single: { ...prev.single, [key]: value } }));
  };

  const setCustom = (key: string, value: string) => {
    setValidationError(null);
    setState((prev) => ({ ...prev, custom: { ...prev.custom, [key]: value } }));
  };

  const toggleMulti = (key: string, value: string, checked: boolean) => {
    setValidationError(null);
    setState((prev) => {
      const current = prev.multi[key] ?? [];
      const next = checked
        ? current.includes(value)
          ? current
          : [...current, value]
        : current.filter((item) => item !== value);
      return { ...prev, multi: { ...prev.multi, [key]: next } };
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const result = buildAnswer(form, state);
    if (result.error || !result.answer) {
      setValidationError(result.error ?? "Заполните все поля");
      return;
    }
    await onReply(form.id, result.answer);
  };

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="rounded-lg border border-primary/30 bg-card p-4"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-[11px] text-primary">
              ?
            </span>
            {isQuestion ? "Уточняющий вопрос" : form.title || "Форма"}
            {total > 1 ? " · несколько вопросов" : ""}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Ответьте на {total} {total === 1 ? "вопрос" : total < 5 ? "вопроса" : "вопросов"} — ассистент продолжит после ответа.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {form.fields.map((field, index) => {
          const options = field.options ?? [];
          const label = fieldLabel(field);
          const inputId = `${form.id}-${field.key}`;
          return (
            <div key={field.key} className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor={inputId}>
                {total > 1 ? (
                  <span className="mr-1.5 text-xs font-semibold text-primary">
                    {index + 1}/{total}
                  </span>
                ) : null}
                {label}
              </label>

              {field.type === "external" ? (
                <a
                  href={field.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-primary underline"
                >
                  Открыть форму
                </a>
              ) : field.type === "multiselect" ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    {options.map((option) => {
                      const checked = (state.multi[field.key] ?? []).includes(option.value);
                      return (
                        <label
                          key={option.value}
                          className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-secondary/50"
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 size-5 accent-[var(--color-primary)]"
                            checked={checked}
                            disabled={busy}
                            onChange={(event) =>
                              toggleMulti(field.key, option.value, event.target.checked)
                            }
                          />
                          <span>
                            <span className="font-medium">{option.label}</span>
                            {option.description ? (
                              <span className="block text-xs text-muted-foreground">
                                {option.description}
                              </span>
                            ) : null}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {field.custom ? (
                    <input
                      type="text"
                      className={INPUT_CLASS}
                      placeholder="Свой вариант"
                      value={state.custom[field.key] ?? ""}
                      disabled={busy}
                      onChange={(event) => setCustom(field.key, event.target.value)}
                    />
                  ) : null}
                </>
              ) : options.length > 0 ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    {options.map((option) => {
                      const checked = state.single[field.key] === option.value;
                      return (
                        <label
                          key={option.value}
                          className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-secondary/50"
                        >
                          <input
                            type="radio"
                            name={`${form.id}-${field.key}`}
                            className="mt-0.5 size-5 accent-[var(--color-primary)]"
                            checked={checked}
                            disabled={busy}
                            onChange={() => setSingle(field.key, option.value)}
                          />
                          <span>
                            <span className="font-medium">{option.label}</span>
                            {option.description ? (
                              <span className="block text-xs text-muted-foreground">
                                {option.description}
                              </span>
                            ) : null}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {field.custom ? (
                    <input
                      id={inputId}
                      type="text"
                      className={INPUT_CLASS}
                      placeholder="Или свой ответ"
                      value={state.custom[field.key] ?? ""}
                      disabled={busy}
                      onChange={(event) => setCustom(field.key, event.target.value)}
                    />
                  ) : null}
                </>
              ) : field.type === "boolean" ? (
                <div className="flex gap-2">
                  {[
                    { value: "true", label: "Да" },
                    { value: "false", label: "Нет" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      disabled={busy}
                      onClick={() => setSingle(field.key, option.value)}
                      className={`min-h-11 rounded-lg border px-5 py-2 text-sm transition disabled:opacity-50 ${
                        state.single[field.key] === option.value
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:bg-secondary"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  id={inputId}
                  type={field.type === "number" || field.type === "integer" ? "number" : "text"}
                  step={field.type === "number" ? "any" : undefined}
                  className={INPUT_CLASS}
                  value={state.single[field.key] ?? ""}
                  disabled={busy}
                  onChange={(event) => setSingle(field.key, event.target.value)}
                />
              )}
            </div>
          );
        })}
      </div>

      {validationError ? (
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          {validationError}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          className={BTN_SECONDARY}
          disabled={busy}
          onClick={() => void onCancel(form.id)}
        >
          Отменить вопрос
        </Button>
        <Button type="submit" className={BTN_PRIMARY} disabled={busy}>
          {busy ? "Отправка…" : "Ответить"}
        </Button>
      </div>
    </form>
  );
}
