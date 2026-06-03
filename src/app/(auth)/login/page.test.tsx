import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import LoginPage from "./page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/login",
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/shared/api/composition-root", () => ({
  createApplicationServices: vi.fn(),
}));

describe("LoginPage", () => {
  it("renders LinkedIn above the email form", () => {
    render(<LoginPage />);

    const linkedInButton = screen.getByRole("button", {
      name: /continuer avec linkedin/i,
    });
    const emailDisclosure = screen.getByRole("button", {
      name: /continuer par email/i,
    });

    expect(
      linkedInButton.compareDocumentPosition(emailDisclosure) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("reveals the email form on demand", async () => {
    render(<LoginPage />);

    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /continuer par email/i }));

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^mot de passe/i)).toBeInTheDocument();
  });
});
