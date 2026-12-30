import { cn } from "../lib/utils/cn";
import { useThemeCycle } from "../hooks/useThemeCycle";
import { IconButton } from "./ui";

interface ThemeCycleButtonProps {
  className?: string;
}

/** Круглая кнопка темы: один клик циклически меняет светлую/тёмную/системную. */
export function ThemeCycleButton({ className }: ThemeCycleButtonProps) {
  const { label, icon: Icon, cycle } = useThemeCycle();
  return (
    <IconButton
      label={label}
      title={label}
      icon={<Icon className="size-icon" aria-hidden="true" />}
      variant="secondary"
      className={cn(className)}
      onClick={cycle}
    />
  );
}
