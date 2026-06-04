import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/domain/auth/auth-errors";
import { createApplicationServices } from "@/shared/api/composition-root";
import { AuthForm } from "./auth-form";

let currentSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => currentSearchParams,
}));

vi.mock("@/shared/api/composition-root", () => ({
  createApplicationServices: vi.fn(),
}));

const login = vi.fn();
const registerCandidate = vi.fn();

function mockServices() {
  vi.mocked(createApplicationServices).mockReturnValue({
    auth: {
      bootSession: vi.fn(),
      getCurrentSession: vi.fn(),
      linkedInOAuth: vi.fn(),
      login,
      logout: vi.fn(),
      refreshSession: vi.fn(),
      registerCandidate,
      startLinkedInOAuth: vi.fn(),
    },
    profile: {} as ReturnType<typeof createApplicationServices>["profile"],
    searchAgent: {} as ReturnType<typeof createApplicationServices>["searchAgent"],
  });
}

describe("AuthForm", () => {
  beforeEach(() => {
    currentSearchParams = new URLSearchParams();
    login.mockReset();
    registerCandidate.mockReset();
    mockServices();
  });

  it("shows inline Zod errors and keeps submit disabled while invalid", async () => {
    render(<AuthForm mode="login" />);

    const submit = screen.getByRole("button", { name: /se connecter/i });
    expect(submit).toBeDisabled();

    await userEvent.type(screen.getByLabelText(/email/i), "invalid");
    await userEvent.type(screen.getByLabelText(/^mot de passe/i), "short");

    expect(await screen.findByText("Adresse email invalide")).toBeInTheDocument();
    expect(await screen.findByText("Minimum 8 caractères")).toBeInTheDocument();
    expect(submit).toBeDisabled();
  });

  it("shows server errors", async () => {
    login.mockRejectedValue(new Error("Backend unavailable"));
    render(<AuthForm mode="login" />);

    await userEvent.type(screen.getByLabelText(/email/i), "candidate@sovrum.ch");
    await userEvent.type(screen.getByLabelText(/^mot de passe/i), "secure-password");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /se connecter/i })).toBeEnabled();
    });
    await userEvent.click(screen.getByRole("button", { name: /se connecter/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Connexion impossible pour le moment.",
    );
  });

  it("clears password when login receives a 401", async () => {
    login.mockRejectedValue(new UnauthorizedError());
    render(<AuthForm mode="login" />);

    const passwordInput = screen.getByLabelText(/^mot de passe/i);
    await userEvent.type(screen.getByLabelText(/email/i), "candidate@sovrum.ch");
    await userEvent.type(passwordInput, "secure-password");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /se connecter/i })).toBeEnabled();
    });
    await userEvent.click(screen.getByRole("button", { name: /se connecter/i }));

    await waitFor(() => {
      expect(passwordInput).toHaveValue("");
    });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Email ou mot de passe incorrect.",
    );
  });
});
