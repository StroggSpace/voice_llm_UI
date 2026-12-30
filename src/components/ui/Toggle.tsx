import {
  createContext,
  useContext,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "../../lib/utils/cn";
import { TOGGLE_CHIP_CLASS, TOGGLE_GROUP_CLASS } from "./presets";

interface ToggleGroupContextValue {
  value: string[];
  multiple: boolean;
  disabled: boolean;
  toggle: (value: string) => void;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null);

export interface ChipToggleProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  value?: string;
}

/** Кнопка-фильтр/чип: одиночная или внутри ChipToggleGroup. */
export function ChipToggle({
  pressed = false,
  onPressedChange,
  value,
  disabled,
  className,
  onClick,
  type = "button",
  ...props
}: ChipToggleProps) {
  const group = useContext(ToggleGroupContext);
  const inGroup = Boolean(group && value !== undefined);
  const isPressed = inGroup ? group!.value.includes(value!) : pressed;
  const isDisabled = disabled ?? group?.disabled ?? false;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (inGroup) {
      group!.toggle(value!);
    } else {
      onPressedChange?.(!pressed);
    }
  };

  return (
    <button
      {...props}
      type={type}
      disabled={isDisabled}
      aria-pressed={isPressed}
      data-pressed={isPressed ? "" : undefined}
      onClick={handleClick}
      className={cn(TOGGLE_CHIP_CLASS, className)}
    />
  );
}

export interface ChipToggleGroupProps {
  value: string[];
  onValueChange: (value: string[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}

export function ChipToggleGroup({
  value,
  onValueChange,
  multiple = false,
  disabled = false,
  ariaLabel,
  className,
  children,
}: ChipToggleGroupProps) {
  const toggle = (item: string) => {
    if (disabled) return;
    if (multiple) {
      onValueChange(
        value.includes(item)
          ? value.filter((entry) => entry !== item)
          : [...value, item],
      );
      return;
    }
    onValueChange(value.includes(item) ? [] : [item]);
  };

  return (
    <ToggleGroupContext.Provider value={{ value, multiple, disabled, toggle }}>
      <div
        role="group"
        aria-label={ariaLabel}
        className={cn(TOGGLE_GROUP_CLASS, className)}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
}
