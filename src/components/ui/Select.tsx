import {
  Select as SdkSelect,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { cn } from "../../lib/utils/cn";
import { INPUT_CLASS, SELECT_CONTENT_CLASS, SELECT_ITEM_CLASS } from "./presets";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  items: SelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

/** Выпадающий список на UI SDK Select с едиными токенами. */
export function Select({
  items,
  value,
  onValueChange,
  disabled = false,
  placeholder,
  className,
}: SelectProps) {
  return (
    <SdkSelect
      items={items}
      value={value}
      onValueChange={(next: string | null) => {
        if (next) onValueChange(next);
      }}
      disabled={disabled}
    >
      <SelectTrigger className={cn(INPUT_CLASS, "flex items-center justify-between gap-2 text-left", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={SELECT_CONTENT_CLASS}>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} className={SELECT_ITEM_CLASS}>
            {item.label}
            <SelectItemIndicator />
          </SelectItem>
        ))}
      </SelectContent>
    </SdkSelect>
  );
}
