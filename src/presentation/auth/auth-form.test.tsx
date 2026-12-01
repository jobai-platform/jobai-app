import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/domain/auth/auth-errors";
import { createApplicationServices } from "@/shared/api/composition-root";
import { showToast } from "@/shared/ui/toast";
import { AuthForm } from "./auth-form";

let currentSearchParams = new URLSearchParams();
const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => currentSearchParams,
}));

vi.mock("@/shared/ui/toast", () => ({
  showToast: vi.fn(),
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
      getAvatar: vi.fn(),
      linkedInOAuth: vi.fn(),
      login,
      logout: vi.fn(),
      uploadAvatar: vi.fn(),
      updateUser: vi.fn(),
      refreshSession: vi.fn(),
      registerCandidate,
      requestPasswordReset: vi.fn(),
      resetPassword: vi.fn(),
      startLinkedInOAuth: vi.fn(),
    },
    profile: {} as ReturnType<typeof createApplicationServices>["profile"],
    billing: {} as ReturnType<typeof createApplicationServices>["billing"],
    analysis: {} as ReturnType<typeof createApplicationServices>["analysis"],
    searchAgent: {} as ReturnType<typeof createApplicationServices>["searchAgent"],
  });
}

describe("AuthForm", () => {
  beforeEach(() => {
    currentSearchParams = new URLSearchParams();
    login.mockReset();
    replace.mockReset();
    registerCandidate.mockReset();
    vi.mocked(showToast).mockReset();
    mockServices();
  });

  it("shows inline Zod errors and blocks invalid submit", async () => {
    render(<AuthForm mode="login" />);

    const submit = screen.getByRole("button", { name: /se connecter/i });
    expect(submit).toBeEnabled();

    await userEvent.type(screen.getByLabelText(/email/i), "invalid");
    await userEvent.type(screen.getByLabelText(/^mot de passe/i), "short");
    await userEvent.click(submit);

    expect(await screen.findByText("Adresse email invalide")).toBeInTheDocument();
    expect(await screen.findByText("Minimum 8 caractères")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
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

  it("redirects a login to a safe next path", async () => {
    currentSearchParams = new URLSearchParams("next=/overview");
    login.mockResolvedValue({ accessToken: "access-token", refreshToken: "refresh-token" });
    render(<AuthForm mode="login" />);

    await userEvent.type(screen.getByLabelText(/email/i), "candidate@sovrum.ch");
    await userEvent.type(screen.getByLabelText(/^mot de passe/i), "secure-password");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /se connecter/i })).toBeEnabled();
    });
    await userEvent.click(screen.getByRole("button", { name: /se connecter/i }));

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/overview");
    });
  });

  it("falls back to /overview for malicious next paths", async () => {
    currentSearchParams = new URLSearchParams("next=https://evil.com");
    login.mockResolvedValue({ accessToken: "access-token", refreshToken: "refresh-token" });
    render(<AuthForm mode="login" />);

    await userEvent.type(screen.getByLabelText(/email/i), "candidate@sovrum.ch");
    await userEvent.type(screen.getByLabelText(/^mot de passe/i), "secure-password");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /se connecter/i })).toBeEnabled();
    });
    await userEvent.click(screen.getByRole("button", { name: /se connecter/i }));

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/overview");
    });
  });

  it("shows a Freemium welcome toast after registration", async () => {
    registerCandidate.mockResolvedValue({
      accessToken: "access-token",
      refreshToken: "refresh-token",
    });
    render(<AuthForm mode="register" />);

    await userEvent.type(screen.getByLabelText(/prénom/i), "Ada");
    await userEvent.type(
      screen.getByLabelText(/nom/i, { selector: 'input[name="lastName"]' }),
      "Lovelace",
    );
    await userEvent.type(screen.getByLabelText(/email/i), "ada@sovrum.ch");
    await userEvent.type(screen.getByLabelText(/^mot de passe/i), "SecurePass123!");
    await userEvent.type(screen.getByLabelText(/confirmer le mot de passe/i), "SecurePass123!");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /créer le compte/i })).toBeEnabled();
    });
    await userEvent.click(screen.getByRole("button", { name: /créer le compte/i }));

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith("success", "Bienvenue, plan Freemium");
      expect(replace).toHaveBeenCalledWith("/overview");
    });
  });
});
