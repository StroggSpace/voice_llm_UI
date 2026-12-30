import { useState } from "react";
import { FORM_COPY } from "../config/forms";
import type { PendingForm } from "../lib/api";
import {
  buildAnswer,
  initialFormState,
  toggleMultiValue,
  type FormState,
} from "../lib/utils/forms";

/** Локальное состояние и валидация одной формы уточняющих вопросов. */
export function useFormCard(
  form: PendingForm,
  busy: boolean,
  onReply: (formId: string, answer: Record<string, unknown>) => Promise<boolean>,
) {
  const [state, setState] = useState<FormState>(() => initialFormState(form.fields));
  const [validationError, setValidationError] = useState<string | null>(null);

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
    setState((prev) => ({
      ...prev,
      multi: {
        ...prev.multi,
        [key]: toggleMultiValue(prev.multi[key] ?? [], value, checked),
      },
    }));
  };

  const submit = async (): Promise<void> => {
    if (busy) return;
    const result = buildAnswer(form, state);
    if (!result.ok) {
      setValidationError(result.error);
      return;
    }
    await onReply(form.id, result.answer);
  };

  return {
    state,
    validationError,
    displayError: validationError ?? FORM_COPY.validationDefault,
    setSingle,
    setCustom,
    toggleMulti,
    submit,
  };
}
