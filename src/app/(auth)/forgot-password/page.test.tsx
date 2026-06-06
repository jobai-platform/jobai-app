import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApplicationServices } from "@/shared/api/composition-root";
import ForgotPasswordPage from "./page";

const requestPasswordReset = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/forgot-password",
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/shared/api/composition-root", () => ({
  createApplicationServices: vi.fn(),
}));

function mockServices() {
  vi.mocked(createApplicationServices).mockReturnValue({
    auth: {
      requestPasswordReset,
    },
  } as unknown as ReturnType<typeof createApplicationServices>);
}

describe("ForgotPasswordPage", () => {
  beforeEach(() => {
    requestPasswordReset.mockReset();
    requestPasswordReset.mockResolvedValue(undefined);
    mockServices();
  });

  it("submits the email and shows the generic anti-enumeration message", async () => {
    render(<ForgotPasswordPage />);

    await userEvent.type(screen.getByLabelText(/email/i), "candidate@sovrum.ch");
    await userEvent.click(
      screen.getByRole("button", { name: /envoyer le lien de réinitialisation/i }),
    );

    await waitFor(() => {
      expect(requestPasswordReset).toHaveBeenCalledWith({
        email: "candidate@sovrum.ch",
      });
    });
    expect(
      await screen.findByText("Si un compte existe, un email a été envoyé."),
    ).toBeInTheDocument();
  });

  it("keeps the generic confirmation when the service rejects", async () => {
    requestPasswordReset.mockRejectedValue(new Error("rate limited"));
    render(<ForgotPasswordPage />);

    await userEvent.type(screen.getByLabelText(/email/i), "candidate@sovrum.ch");
    await userEvent.click(
      screen.getByRole("button", { name: /envoyer le lien de réinitialisation/i }),
    );

    expect(
      await screen.findByText("Si un compte existe, un email a été envoyé."),
    ).toBeInTheDocument();
  });
});
