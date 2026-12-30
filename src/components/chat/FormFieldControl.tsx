import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { FORM_COPY } from "../../config/forms";
import type { FormField, FormOption } from "../../lib/api";
import type { FormState } from "../../lib/utils/forms";
import { fieldLabel } from "../../lib/utils/forms";
import {
  Button,
  Input,
  Label,
  OPTION_INPUT_CLASS,
  OPTION_ROW_CLASS,
} from "../ui";

interface FormFieldControlProps {
  formId: string;
  field: FormField;
  index: number;
  total: number;
  state: FormState;
  busy: boolean;
  setSingle: (key: string, value: string) => void;
  setCustom: (key: string, value: string) => void;
  toggleMulti: (key: string, value: string, checked: boolean) => void;
}

function OptionDescription({ option }: { option: FormOption }) {
  if (!option.description) return null;
  return (
    <span className="block text-xs text-muted-foreground">{option.description}</span>
  );
}

function FormExternalField({ field }: { field: FormField }) {
  if (!field.url) return null;
  return (
    <a
      href={field.url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-control items-center gap-2 text-sm font-medium text-primary underline underline-offset-4"
    >
      {FORM_COPY.externalLink}
      <ArrowTopRightOnSquareIcon className="size-icon-sm" aria-hidden="true" />
    </a>
  );
}

function FormMultiField({
  formId,
  field,
  state,
  busy,
  setCustom,
  toggleMulti,
}: Omit<FormFieldControlProps, "index" | "total" | "setSingle">) {
  const options = field.options ?? [];
  const selected = state.multi[field.key] ?? [];
  return (
    <>
      <div className="flex flex-col gap-1.5">
        {options.map((option) => (
          <label key={option.value} className={OPTION_ROW_CLASS}>
            <input
              type="checkbox"
              name={`${formId}-${field.key}`}
              className={OPTION_INPUT_CLASS}
              checked={selected.includes(option.value)}
              disabled={busy}
              onChange={(event) =>
                toggleMulti(field.key, option.value, event.target.checked)
              }
            />
            <span>
              <span className="font-medium">{option.label}</span>
              <OptionDescription option={option} />
            </span>
          </label>
        ))}
      </div>
      {field.custom ? (
        <Input
          type="text"
          placeholder={FORM_COPY.customOptionMulti}
          value={state.custom[field.key] ?? ""}
          disabled={busy}
          onChange={(event) => setCustom(field.key, event.target.value)}
        />
      ) : null}
    </>
  );
}

function FormSingleChoiceField({
  formId,
  field,
  state,
  busy,
  setSingle,
  setCustom,
}: Omit<FormFieldControlProps, "index" | "total" | "toggleMulti">) {
  const options = field.options ?? [];
  return (
    <>
      <div className="flex flex-col gap-1.5">
        {options.map((option) => (
          <label key={option.value} className={OPTION_ROW_CLASS}>
            <input
              type="radio"
              name={`${formId}-${field.key}`}
              className={OPTION_INPUT_CLASS}
              checked={state.single[field.key] === option.value}
              disabled={busy}
              onChange={() => setSingle(field.key, option.value)}
            />
            <span>
              <span className="font-medium">{option.label}</span>
              <OptionDescription option={option} />
            </span>
          </label>
        ))}
      </div>
      {field.custom ? (
        <Input
          id={`${formId}-${field.key}`}
          type="text"
          placeholder={FORM_COPY.customOptionSingle}
          value={state.custom[field.key] ?? ""}
          disabled={busy}
          onChange={(event) => setCustom(field.key, event.target.value)}
        />
      ) : null}
    </>
  );
}

function FormBooleanField({
  field,
  state,
  busy,
  setSingle,
}: Pick<FormFieldControlProps, "field" | "state" | "busy" | "setSingle">) {
  const selected = state.single[field.key];
  const options = [
    { value: "true", label: FORM_COPY.yes },
    { value: "false", label: FORM_COPY.no },
  ];
  return (
    <div className="flex gap-2">
      {options.map((option) => (
        <Button
          key={option.value}
          size="md"
          variant={selected === option.value ? "primary" : "secondary"}
          disabled={busy}
          aria-pressed={selected === option.value}
          onClick={() => setSingle(field.key, option.value)}
          className="min-w-20 px-5"
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

function FormTextInput({
  formId,
  field,
  state,
  busy,
  setSingle,
}: Pick<FormFieldControlProps, "formId" | "field" | "state" | "busy" | "setSingle">) {
  const isNumber = field.type === "number" || field.type === "integer";
  return (
    <Input
      id={`${formId}-${field.key}`}
      type={isNumber ? "number" : "text"}
      step={field.type === "number" ? "any" : undefined}
      value={state.single[field.key] ?? ""}
      disabled={busy}
      onChange={(event) => setSingle(field.key, event.target.value)}
    />
  );
}

function FieldControlBody(props: FormFieldControlProps) {
  const { field, state, busy, setSingle, setCustom, toggleMulti } = props;
  if (field.type === "external") return <FormExternalField field={field} />;
  if (field.type === "multiselect") {
    return (
      <FormMultiField
        formId={props.formId}
        field={field}
        state={state}
        busy={busy}
        setCustom={setCustom}
        toggleMulti={toggleMulti}
      />
    );
  }
  if (field.options && field.options.length > 0) {
    return (
      <FormSingleChoiceField
        formId={props.formId}
        field={field}
        state={state}
        busy={busy}
        setSingle={setSingle}
        setCustom={setCustom}
      />
    );
  }
  if (field.type === "boolean") {
    return (
      <FormBooleanField
        field={field}
        state={state}
        busy={busy}
        setSingle={setSingle}
      />
    );
  }
  return (
    <FormTextInput
      formId={props.formId}
      field={field}
      state={state}
      busy={busy}
      setSingle={setSingle}
    />
  );
}

/** Одно поле формы: подпись/прогресс + подходящий контрол. */
export function FormFieldControl(props: FormFieldControlProps) {
  const { formId, field, index, total } = props;
  const inputId = `${formId}-${field.key}`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>
        {total > 1 ? (
          <span className="mr-1.5 text-xs font-semibold text-primary">
            {index + 1}/{total}
          </span>
        ) : null}
        {fieldLabel(field)}
      </Label>
      <FieldControlBody {...props} />
    </div>
  );
}
