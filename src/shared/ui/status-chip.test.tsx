import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusChip } from "./status-chip";

describe("StatusChip", () => {
  it("renders the secured status accessibly", () => {
    render(<StatusChip status="secured" />);

    expect(screen.getByText("Secured")).toBeInTheDocument();
  });
});
