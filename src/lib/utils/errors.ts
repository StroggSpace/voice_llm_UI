import { WORKSPACE_COPY } from "../../config/app";
import { ApiError } from "../api";

/** Единое преобразование ошибок API/сети/рантайма в читаемый текст. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) return WORKSPACE_COPY.offlineError;
  if (error instanceof Error && error.message) return error.message;
  return WORKSPACE_COPY.sessionErrorDefault;
}
