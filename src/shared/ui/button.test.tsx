import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("disables the button and exposes busy state while loading", () => {
    render(<Button loading>Analyse en cours</Button>);

    const button = screen.getByRole("button", { name: /analyse en cours/i });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});
