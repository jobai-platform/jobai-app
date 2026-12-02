import { render, screen } from "@testing-library/react";
import { act } from "react";
import { describe, expect, it } from "vitest";
import { Toaster } from "./toaster";

describe("Toaster", () => {
  it("uses semantic success tokens", async () => {
    render(<Toaster />);
    act(() => {
      window.dispatchEvent(
        new CustomEvent("jobai:toast", { detail: { kind: "success", message: "Profil enregistré" } }),
      );
    });

    const toast = await screen.findByRole("status");
    expect(toast).toHaveClass("border-success/30", "bg-success/10", "text-success");
  });

  it("uses semantic danger tokens for errors", async () => {
    render(<Toaster />);
    act(() => {
      window.dispatchEvent(new CustomEvent("jobai:toast", { detail: { kind: "error", message: "Échec" } }));
    });

    const toast = await screen.findByRole("status");
    expect(toast).toHaveClass("border-danger/30", "bg-danger/10", "text-danger");
  });
});
