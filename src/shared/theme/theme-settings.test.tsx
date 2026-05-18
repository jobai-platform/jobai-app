import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "./theme-provider";
import { ThemeSettings } from "./theme-settings";

function mockMatchMedia(matches = false) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      addEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches,
      media: query,
      onchange: null,
      removeEventListener: vi.fn(),
    })),
  });
}

describe("ThemeSettings", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockMatchMedia(false);
  });

  it("renders the three theme modes and persists the selected mode", async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ThemeSettings />
      </ThemeProvider>,
    );

    expect(screen.getByRole("radio", { name: /sombre/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /clair/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /système/i })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: /sombre/i }));

    expect(screen.getByRole("radio", { name: /sombre/i })).toBeChecked();
    expect(window.localStorage.getItem("jobai-theme-mode")).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.click(screen.getByRole("radio", { name: /clair/i }));

    expect(screen.getByRole("radio", { name: /clair/i })).toBeChecked();
    expect(window.localStorage.getItem("jobai-theme-mode")).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});
