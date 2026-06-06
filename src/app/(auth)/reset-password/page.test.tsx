import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InvalidTokenError } from "@/domain/auth/auth-errors";
import { createApplicationServices } from "@/shared/api/composition-root";
import ResetPasswordPage from "./page";

const replace = vi.fn();
const resetPassword = vi.fn();
let currentSearchParams = new URLSearchParams("token=valid-reset-token");

vi.mock("next/navigation", () => ({
  usePathname: () => "/reset-password",
  useRouter: () => ({ replace }),
  useSearchParams: () => currentSearchParams,
}));

vi.mock("@/shared/api/composition-root", () => ({
  createApplicationServices: vi.fn(),
}));

function mockServices() {
  vi.mocked(createApplicationServices).mockReturnValue({
    auth: {
      resetPassword,
    },
  } as unknown as ReturnType<typeof createApplicationServices>);
}

async function fillResetForm(password = "SecurePass123!") {
  await userEvent.type(screen.getByLabelText(/^nouveau mot de passe/i), password);
  await userEvent.type(screen.getByLabelText(/confirmer le mot de passe/i), password);
}

describe("ResetPasswordPage", () => {
  beforeEach(() => {
    currentSearchParams = new URLSearchParams("token=valid-reset-token");
    replace.mockReset();
    resetPassword.mockReset();
    resetPassword.mockResolvedValue(undefined);
    mockServices();
  });

  it("submits a valid token and redirects to login success reason", async () => {
    render(<ResetPasswordPage />);

    await fillResetForm();
    await userEvent.click(screen.getByRole("button", { name: /réinitialiser le mot de passe/i }));

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalledWith({
        password: "SecurePass123!",
        token: "valid-reset-token",
      });
    });
    expect(replace).toHaveBeenCalledWith("/login?reason=password_reset_success");
  });

  it("shows invalid link copy and CTA when the token is missing", () => {
    currentSearchParams = new URLSearchParams();

    render(<ResetPasswordPage />);

    expect(screen.getByText("Lien expiré ou invalide")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /demander un nouveau lien/i })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("shows invalid token copy and CTA when the API rejects the token", async () => {
    resetPassword.mockRejectedValue(new InvalidTokenError());
    render(<ResetPasswordPage />);

    await fillResetForm();
    await userEvent.click(screen.getByRole("button", { name: /réinitialiser le mot de passe/i }));

    expect(await screen.findByText("Lien expiré ou invalide")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /demander un nouveau lien/i })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows a retry message without an invalid-token CTA on operational failure", async () => {
    resetPassword.mockRejectedValue(new Error("network unavailable"));
    render(<ResetPasswordPage />);

    await fillResetForm();
    await userEvent.click(screen.getByRole("button", { name: /réinitialiser le mot de passe/i }));

    expect(
      await screen.findByText(/impossible de réinitialiser le mot de passe/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /demander un nouveau lien/i })).not.toBeInTheDocument();
  });

  it("blocks weak passwords before calling the API", async () => {
    render(<ResetPasswordPage />);

    await fillResetForm("weak");
    await userEvent.click(screen.getByRole("button", { name: /réinitialiser le mot de passe/i }));

    expect(await screen.findByText("Minimum 12 caractères")).toBeInTheDocument();
    expect(resetPassword).not.toHaveBeenCalled();
  });
});
