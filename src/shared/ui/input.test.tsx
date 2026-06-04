import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "./input";

describe("Input", () => {
  it("links description and error messages to the control", () => {
    render(
      <Input
        description="Visible uniquement après validation candidat."
        error="Le rôle cible est requis."
        label="Rôle cible"
        name="targetRole"
      />,
    );

    const input = screen.getByLabelText("Rôle cible");
    const description = screen.getByText("Visible uniquement après validation candidat.");
    const error = screen.getByText("Le rôle cible est requis.");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute(
      "aria-describedby",
      `${description.id} ${error.id}`,
    );
  });
});
