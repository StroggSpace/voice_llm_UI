export const PERMISSION_ACTION_LABELS: Record<string, string> = {
  edit: "Изменение файла",
  write: "Запись файла",
  bash: "Выполнение команды",
};

export const FORM_COPY = {
  questionTitle: "Уточняющий вопрос",
  formTitle: "Форма",
  multipleSuffix: " · несколько вопросов",
  intro: (total: number) =>
    `Ответьте на ${total} ${total === 1 ? "вопрос" : total < 5 ? "вопроса" : "вопросов"} — ассистент продолжит после ответа.`,
  externalLink: "Открыть форму",
  customOptionMulti: "Свой вариант",
  customOptionSingle: "Или свой ответ",
  yes: "Да",
  no: "Нет",
  cancel: "Отменить вопрос",
  reply: "Ответить",
  sending: "Отправка…",
  validationDefault: "Заполните все поля",
  fieldRequiredChoice: (label: string) => `Выберите вариант: ${label}`,
  fieldRequiredChoiceOrCustom: (label: string) => `Выберите вариант или введите ответ: ${label}`,
  fieldRequiredBoolean: (label: string) => `Выберите «Да» или «Нет»: ${label}`,
  fieldRequiredNumber: (label: string) => `Введите число: ${label}`,
  fieldInvalidNumber: (label: string) => `Нужно число: ${label}`,
  fieldInvalidInteger: (label: string) => `Нужно целое число: ${label}`,
  fieldRequiredText: (label: string) => `Введите ответ: ${label}`,
  permissions: {
    titlePrefix: "Нужно подтверждение",
    reject: "Отклонить",
    allow: "Разрешить",
    sending: "Отправка…",
  },
} as const;
