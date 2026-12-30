import { useCallback, useEffect, useMemo, useState } from "react";
import { NOTIFICATION_KEYS } from "../config/notifications";
import {
  FALLBACK_SPEAKERS,
  SETTINGS_COPY,
  SETTINGS_DEFAULTS,
  SETTINGS_VALIDATION,
  SPEAKER_LABELS,
} from "../config/settings";
import {
  fetchSettings,
  resetSettings,
  updateSettings,
  type SettingsData,
} from "../lib/api";
import { dismissNotification, notify } from "../lib/notifications";
import { describeError } from "../lib/utils/errors";
import {
  formFromSettings,
  validateSettingsForm,
  type SettingsFormState,
} from "../lib/utils/settings";

/** Загрузка, валидация, сохранение и сброс runtime-настроек голоса. */
export function useSettingsController() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [form, setForm] = useState<SettingsFormState>({
    speaker: SETTINGS_DEFAULTS.speaker,
    vadStop: SETTINGS_DEFAULTS.vadStop,
    idleTimeout: SETTINGS_DEFAULTS.idleTimeout,
  });
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<"save" | "reset" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchSettings().then(
      (result) => {
        if (cancelled) return;
        setData(result);
        setForm(formFromSettings(result));
        setLoading(false);
      },
      (err: unknown) => {
        if (cancelled) return;
        setError(describeError(err));
        setLoading(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const updateField = useCallback(
    <K extends keyof SettingsFormState>(key: K, value: SettingsFormState[K]) => {
      setError(null);
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const persist = useCallback(
    async (
      kind: "save" | "reset",
      request: () => Promise<SettingsData>,
      successTitle: string,
      successDescription: string,
    ) => {
      setPending(kind);
      setError(null);
      try {
        const updated = await request();
        setData(updated);
        setForm(formFromSettings(updated));
        dismissNotification(NOTIFICATION_KEYS.settingsError);
        notify({
          key: NOTIFICATION_KEYS.settingsSaved,
          kind: "settings",
          severity: "success",
          title: successTitle,
          description: successDescription,
          duration: 4000,
        });
      } catch (err) {
        const message = describeError(err);
        setError(message);
        notify({
          key: NOTIFICATION_KEYS.settingsError,
          kind: "settings",
          severity: "error",
          title:
            kind === "save"
              ? SETTINGS_VALIDATION.saveErrorTitle
              : SETTINGS_VALIDATION.resetErrorTitle,
          description: message,
        });
      } finally {
        setPending(null);
      }
    },
    [],
  );

  const save = useCallback(async () => {
    if (loading || pending) return;
    const result = validateSettingsForm(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    await persist(
      "save",
      () => updateSettings(result.patch),
      SETTINGS_COPY.savedTitle,
      SETTINGS_COPY.savedDescription,
    );
  }, [form, loading, pending, persist]);

  const reset = useCallback(async () => {
    if (loading || pending) return;
    await persist(
      "reset",
      resetSettings,
      SETTINGS_COPY.resetTitle,
      SETTINGS_COPY.resetDescription,
    );
  }, [loading, pending, persist]);

  const speakers = useMemo(
    () => data?.options.tts_speakers ?? [...FALLBACK_SPEAKERS],
    [data],
  );

  const speakerItems = useMemo(
    () =>
      speakers.map((speaker) => ({
        value: speaker,
        label: SPEAKER_LABELS[speaker] ?? speaker,
      })),
    [speakers],
  );

  return {
    data,
    form,
    loading,
    saving: pending === "save",
    resetting: pending === "reset",
    busy: loading || pending !== null,
    error,
    updateField,
    save,
    reset,
    speakerItems,
  };
}
