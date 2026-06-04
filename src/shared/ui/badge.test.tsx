import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders semantic badge text", () => {
    render(<Badge tone="green">Validé</Badge>);

    expect(screen.getByText("Validé")).toBeInTheDocument();
  });
});
