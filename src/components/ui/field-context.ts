import { createContext, useContext } from "react";

export interface FieldContextValue {
  id: string;
  name?: string;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}
