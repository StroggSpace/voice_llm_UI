import { FORM_COPY } from "../../config/forms";
import type { FormField, PendingForm } from "../api";

export interface FormState {
  single: Record<string, string>;
  multi: Record<string, string[]>;
  custom: Record<string, string>;
}

/** Человекочитаемая подпись поля формы (title + description без дублей). */
export function fieldLabel(field: FormField): string {
  const title = (field.title ?? "").trim();
  const description = (field.description ?? "").trim();
  if (title && description && !description.toLowerCase().includes(title.toLowerCase())) {
    return `${title}: ${description}`;
  }
  return description || title || field.key;
}

/** Начальное состояние контролируемых полей формы. */
export function initialFormState(fields: FormField[]): FormState {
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

export type BuildAnswerResult =
  | { ok: true; answer: Record<string, unknown> }
  | { ok: false; error: string };

/** Проверить и собрать ответ формы для API. */
export function buildAnswer(form: PendingForm, state: FormState): BuildAnswerResult {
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
        return { ok: false, error: FORM_COPY.fieldRequiredChoice(label) };
      }
      continue;
    }

    if (field.options && field.options.length > 0) {
      const customValue = (state.custom[field.key] ?? "").trim();
      const selected = state.single[field.key] ?? "";
      const value = customValue || selected;
      if (!value) {
        return { ok: false, error: FORM_COPY.fieldRequiredChoiceOrCustom(label) };
      }
      answer[field.key] = value;
      continue;
    }

    if (field.type === "boolean") {
      const value = state.single[field.key] ?? "";
      if (value !== "true" && value !== "false") {
        return { ok: false, error: FORM_COPY.fieldRequiredBoolean(label) };
      }
      answer[field.key] = value === "true";
      continue;
    }

    if (field.type === "number" || field.type === "integer") {
      const raw = (state.single[field.key] ?? "").trim().replace(",", ".");
      if (!raw) return { ok: false, error: FORM_COPY.fieldRequiredNumber(label) };
      const value = Number(raw);
      if (!Number.isFinite(value)) {
        return { ok: false, error: FORM_COPY.fieldInvalidNumber(label) };
      }
      if (field.type === "integer" && !Number.isInteger(value)) {
        return { ok: false, error: FORM_COPY.fieldInvalidInteger(label) };
      }
      answer[field.key] = value;
      continue;
    }

    const text = (state.single[field.key] ?? "").trim();
    if (!text) return { ok: false, error: FORM_COPY.fieldRequiredText(label) };
    answer[field.key] = text;
  }

  return { ok: true, answer };
}

/** Переключить значение в мультивыборе без мутаций. */
export function toggleMultiValue(current: string[], value: string, checked: boolean): string[] {
  if (checked) return current.includes(value) ? current : [...current, value];
  return current.filter((item) => item !== value);
}
