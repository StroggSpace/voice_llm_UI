import { APP_CONFIG } from "../../config/app";

const TIMESTAMP_FORMAT: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
};

/** Дата/время сообщения или задачи в коротком формате. */
export function formatTimestamp(value?: number | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(APP_CONFIG.locale, TIMESTAMP_FORMAT);
}

/** Число в виде двузначного моно-счётчика: 0 → "00", 12 → "12". */
export function formatCount(value: number): string {
  return String(value).padStart(2, "0");
}
