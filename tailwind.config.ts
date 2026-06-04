import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/presentation/**/*.{ts,tsx}",
    "./src/shared/**/*.{ts,tsx}",
    "./src/stories/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--color-background) / <alpha-value>)",
        foreground: "rgb(var(--color-foreground) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        "muted-foreground": "rgb(var(--color-muted-foreground) / <alpha-value>)",
        border: "rgb(var(--color-border) / <alpha-value>)",
        card: "rgb(var(--color-card) / <alpha-value>)",
        primary: "rgb(var(--color-primary) / <alpha-value>)",
        "primary-foreground": "rgb(var(--color-primary-foreground) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        success: "rgb(var(--color-success) / <alpha-value>)",
        warning: "rgb(var(--color-warning) / <alpha-value>)",
        danger: "rgb(var(--color-danger) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      spacing: {
        "control-x": "var(--space-control-x)",
        "control-y": "var(--space-control-y)",
        card: "var(--space-card)",
      },
      borderRadius: {
        control: "var(--radius-control)",
        card: "var(--radius-card)",
        badge: "var(--radius-badge)",
      },
      boxShadow: {
        "focus-ring": "0 0 0 var(--focus-ring-width) rgb(var(--focus-ring-color) / 0.16)",
        control: "var(--shadow-control)",
        panel: "var(--shadow-panel)",
      },
      ringColor: {
        focus: "rgb(var(--focus-ring-color) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};

export default config;
