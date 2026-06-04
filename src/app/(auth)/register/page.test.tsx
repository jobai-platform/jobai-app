import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RegisterPage from "./page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/register",
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/shared/api/composition-root", () => ({
  createApplicationServices: vi.fn(),
}));

describe("RegisterPage", () => {
  it("renders the Swiss Sovereign AI badge above the register form", () => {
    render(<RegisterPage />);

    const badge = screen.getByTestId("sovereign-ai-badge");
    const firstName = screen.getByLabelText(/prénom/i);

    expect(badge).toBeInTheDocument();
    expect(
      badge.compareDocumentPosition(firstName) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
