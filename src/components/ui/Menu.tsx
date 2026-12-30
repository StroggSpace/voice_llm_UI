import type { ComponentProps } from "react";
import {
  Menu as SdkMenu,
  MenuContent as SdkMenuContent,
  MenuItem as SdkMenuItem,
  MenuTrigger as SdkMenuTrigger,
} from "@ui-sdk/react/menu";
import { cn } from "../../lib/utils/cn";
import { MENU_CONTENT_CLASS, MENU_ITEM_CLASS } from "./presets";

type StringClassName<Props extends { className?: unknown }> = Omit<Props, "className"> & {
  className?: string;
};

export const Menu = SdkMenu;

export function MenuTrigger({
  className,
  ...props
}: StringClassName<ComponentProps<typeof SdkMenuTrigger>>) {
  return <SdkMenuTrigger {...props} className={className} />;
}

export function MenuContent({
  className,
  ...props
}: StringClassName<ComponentProps<typeof SdkMenuContent>>) {
  return <SdkMenuContent {...props} className={cn(MENU_CONTENT_CLASS, className)} />;
}

export function MenuItem({
  className,
  ...props
}: StringClassName<ComponentProps<typeof SdkMenuItem>>) {
  return <SdkMenuItem {...props} className={cn(MENU_ITEM_CLASS, className)} />;
}
