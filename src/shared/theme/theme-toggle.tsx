"use client";

import { LaptopMinimal, MoonStar, SunMedium } from "lucide-react";
import type { ThemeMode } from "./theme-provider";
import { useTheme } from "./theme-provider";
import { cn } from "@/shared/lib/cn";

const options: Array<{
  mode: ThemeMode;
  label: string;
  icon: typeof SunMedium;
}> = [
  { mode: "system", label: "Système", icon: LaptopMinimal },
  { mode: "light", label: "Clair", icon: SunMedium },
  { mode: "dark", label: "Sombre", icon: MoonStar },
];

export function ThemeToggle() {
  const { mode, setMode } = useTheme();

  return (
    <div className="inline-flex items-center rounded-full bg-black/95 p-1 shadow-[0_12px_24px_rgba(0,0,0,0.24)] ring-1 ring-white/5">
      {options.map(({ mode: optionMode, label, icon: Icon }) => {
        const active = mode === optionMode;

        return (
          <button
            key={optionMode}
            aria-pressed={active}
            aria-label={label}
            className={cn(
              "inline-flex h-7 w-7 items-center justify-center rounded-full transition",
              active ? "bg-white/12 text-white" : "text-white/45 hover:text-white/80",
            )}
            onClick={() => setMode(optionMode)}
            type="button"
          >
            <Icon aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}
