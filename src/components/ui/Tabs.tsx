import type { ComponentProps } from "react";
import {
  Tabs as SdkTabs,
  TabsList as SdkTabsList,
  TabsPanel as SdkTabsPanel,
  TabsTab as SdkTabsTab,
} from "@ui-sdk/react/tabs";
import { cn } from "../../lib/utils/cn";
import { TABS_LIST_CLASS, TABS_TAB_CLASS } from "./presets";

type StringClassName<Props extends { className?: unknown }> = Omit<Props, "className"> & {
  className?: string;
};

export const Tabs = SdkTabs;

export function TabsList({
  className,
  ...props
}: StringClassName<ComponentProps<typeof SdkTabsList>>) {
  return <SdkTabsList {...props} className={cn(TABS_LIST_CLASS, className)} />;
}

export function TabsTab({
  className,
  ...props
}: StringClassName<ComponentProps<typeof SdkTabsTab>>) {
  return <SdkTabsTab {...props} className={cn(TABS_TAB_CLASS, className)} />;
}

export function TabsPanel({
  className,
  ...props
}: StringClassName<ComponentProps<typeof SdkTabsPanel>>) {
  return (
    <SdkTabsPanel {...props} className={cn("min-h-0 flex-1 outline-none", className)} />
  );
}
