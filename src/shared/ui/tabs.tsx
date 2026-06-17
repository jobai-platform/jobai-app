"use client";

import * as React from "react";
import { cn } from "@/shared/lib/cn";

type TabsContextValue = {
  value: string;
  onValueChange: (value: string) => void;
};

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext(componentName: string) {
  const context = React.useContext(TabsContext);

  if (!context) {
    throw new Error(`${componentName} must be used within Tabs`);
  }

  return context;
}

export function Tabs<T extends string>({
  children,
  className,
  onValueChange,
  value,
}: {
  children: React.ReactNode;
  className?: string;
  onValueChange: (value: T) => void;
  value: T;
}) {
  return (
    <TabsContext.Provider value={{ onValueChange: onValueChange as (value: string) => void, value }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className} role="tablist">{children}</div>;
}

export function TabsTrigger({
  children,
  className,
  value,
}: {
  children: React.ReactNode;
  className?: string;
  value: string;
}) {
  const { onValueChange, value: activeValue } = useTabsContext("TabsTrigger");
  const active = activeValue === value;

  return (
    <button
      aria-selected={active}
      className={cn(
        "flex h-[46px] shrink-0 items-center px-3 text-sm leading-5 whitespace-nowrap transition-colors duration-300",
        active ? "text-foreground font-medium" : "text-muted-foreground font-normal hover:text-foreground",
        className,
      )}
      role="tab"
      type="button"
      onClick={() => onValueChange(value)}
    >
      {children}
    </button>
  );
}

export function TabsContent({
  children,
  className,
  value,
}: {
  children: React.ReactNode;
  className?: string;
  value: string;
}) {
  const { value: activeValue } = useTabsContext("TabsContent");

  if (activeValue !== value) {
    return null;
  }

  return <div className={className}>{children}</div>;
}
