import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ToastSurface } from "./toaster";

describe("ToastSurface", () => {
  it("renders platform notification content accessibly", () => {
    render(<ToastSurface kind="info" message="Analyse prête." />);

    expect(screen.getByRole("status")).toHaveTextContent("Information");
    expect(screen.getByRole("status")).toHaveTextContent("Analyse prête.");
  });
});
