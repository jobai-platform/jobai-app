"use client";

import { Check, LaptopMinimal, MoonStar, SunMedium } from "lucide-react";
import type { ThemeMode } from "./theme-provider";
import { useTheme } from "./theme-provider";
import { cn } from "@/shared/lib/cn";

const themeOptions: Array<{
  mode: ThemeMode;
  title: string;
  description: string;
  icon: typeof SunMedium;
}> = [
  {
    mode: "dark",
    title: "Sombre",
    description: "Interface à faible luminosité.",
    icon: MoonStar,
  },
  {
    mode: "light",
    title: "Clair",
    description: "Interface lumineuse.",
    icon: SunMedium,
  },
  {
    mode: "system",
    title: "Système",
    description: "Suit le réglage de ton appareil.",
    icon: LaptopMinimal,
  },
];

export function ThemeSettings() {
  const { mode, resolvedTheme, setMode } = useTheme();

  return (
    <fieldset className="space-y-4">
      <div>
        <legend className="text-base font-semibold text-foreground">Apparence</legend>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Choisis comment Sovrum s&apos;affiche sur cet appareil.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Thème de l'interface">
        {themeOptions.map(({ mode: optionMode, title, description, icon: Icon }) => {
          const isSelected = mode === optionMode;

          return (
            <label
              className={cn(
                "relative flex cursor-pointer flex-col gap-4 rounded-lg border p-4 transition",
                "hover:border-primary/60 hover:bg-muted/60",
                "focus-within:outline-none focus-within:outline focus-within:outline-2 focus-within:outline-primary focus-within:outline-offset-2",
                isSelected
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-card text-foreground",
              )}
              key={optionMode}
            >
              <input
                checked={isSelected}
                className="sr-only"
                name="theme-mode"
                onChange={() => setMode(optionMode)}
                type="radio"
                value={optionMode}
              />
              <div className="flex items-center justify-between gap-3">
                <span
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-md border",
                    isSelected
                      ? "border-primary/30 bg-primary text-primary-foreground"
                      : "border-border bg-muted text-muted-foreground",
                  )}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span
                  className={cn(
                    "grid h-6 w-6 place-items-center rounded-full border text-primary",
                    isSelected ? "border-primary bg-primary/10 opacity-100" : "border-border opacity-0",
                  )}
                  aria-hidden="true"
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              </div>
              <span className="space-y-1">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-sm leading-5 text-muted-foreground">{description}</span>
              </span>
            </label>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        Thème appliqué maintenant: {resolvedTheme === "dark" ? "sombre" : "clair"}.
      </p>
    </fieldset>
  );
}
