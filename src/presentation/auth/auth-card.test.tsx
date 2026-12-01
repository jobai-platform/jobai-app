import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthCard } from "./auth-card";
import { LoginLink, RegisterLink } from "./auth-navigation-links";
import { createApplicationServices } from "@/shared/api/composition-root";

let currentSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => currentSearchParams,
}));

vi.mock("@/shared/api/composition-root", () => ({
  createApplicationServices: vi.fn(),
}));

const registerCandidate = vi.fn();

function mockServices() {
  vi.mocked(createApplicationServices).mockReturnValue({
    auth: {
      bootSession: vi.fn(),
      getCurrentSession: vi.fn(),
      getAvatar: vi.fn(),
      linkedInOAuth: vi.fn(),
      login: vi.fn(),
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

async function fillRegisterForm({
  confirmPassword = "SecurePass1!",
  email = "candidate@sovrum.ch",
  firstName = "Ada",
  lastName = "Lovelace",
  password = "SecurePass1!",
  username = "",
}: {
  confirmPassword?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  password?: string;
  username?: string;
} = {}) {
  const user = userEvent.setup();
  const lastNameInput = document.querySelector<HTMLInputElement>(
    'input[name="lastName"]',
  );

  await user.type(screen.getByLabelText(/prénom/i), firstName);
  expect(lastNameInput).not.toBeNull();
  await user.type(lastNameInput as HTMLInputElement, lastName);
  if (username) {
    await user.type(screen.getByLabelText(/nom utilisateur/i), username);
  }
  await user.type(screen.getByLabelText(/email/i), email);
  await user.type(screen.getByLabelText(/^mot de passe/i), password);
  await user.type(screen.getByLabelText(/confirmer le mot de passe/i), confirmPassword);

  return user;
}

describe("AuthCard register UX", () => {
  beforeEach(() => {
    currentSearchParams = new URLSearchParams();
    registerCandidate.mockReset();
    mockServices();
  });

  it("blocks weak passwords before submit", async () => {
    render(<AuthCard mode="register" variant="plain" />);

    const user = await fillRegisterForm({
      confirmPassword: "short",
      password: "short",
    });
    await user.click(screen.getByRole("button", { name: /créer le compte/i }));

    expect(await screen.findByText("Minimum 12 caractères")).toBeInTheDocument();
    expect(registerCandidate).not.toHaveBeenCalled();
  });

  it("blocks submit when password confirmation differs", async () => {
    render(<AuthCard mode="register" variant="plain" />);

    const user = await fillRegisterForm({ confirmPassword: "DifferentPass1!" });
    await user.click(screen.getByRole("button", { name: /créer le compte/i }));

    expect(
      await screen.findByText("Les mots de passe doivent correspondre"),
    ).toBeInTheDocument();
    expect(registerCandidate).not.toHaveBeenCalled();
  });

  it("submits the normalized username", async () => {
    registerCandidate.mockRejectedValue(new Error("stop before navigation"));
    render(<AuthCard mode="register" variant="plain" />);

    const user = await fillRegisterForm({ username: "  ada.lovelace  " });
    await user.click(screen.getByRole("button", { name: /créer le compte/i }));

    await waitFor(() => {
      expect(registerCandidate).toHaveBeenCalledWith({
        email: "candidate@sovrum.ch",
        username: "ada.lovelace",
        first_name: "Ada",
        last_name: "Lovelace",
        password: "SecurePass1!",
      });
    });
  });

  it("marks password rules as primary when the value satisfies them", async () => {
    render(<AuthCard mode="register" variant="plain" />);

    await userEvent.type(screen.getByLabelText(/^mot de passe/i), "SecurePass1!");

    expect(screen.getByText("12 caractères ou plus.").closest("li")).toHaveClass(
      "text-primary",
    );
    expect(screen.getByText("Au moins une majuscule.").closest("li")).toHaveClass(
      "text-primary",
    );
    expect(screen.getByText("Au moins un chiffre.").closest("li")).toHaveClass(
      "text-primary",
    );
    expect(
      screen.getByText("Au moins un caractère spécial.").closest("li"),
    ).toHaveClass("text-primary");
  });

  it("lets users show and hide password fields", async () => {
    render(<AuthCard mode="register" variant="plain" />);

    const passwordInput = screen.getByLabelText(/^mot de passe/i);
    const toggle = screen.getByRole("button", {
      name: "Afficher le mot de passe",
    });

    expect(passwordInput).toHaveAttribute("type", "password");
    await userEvent.click(toggle);
    expect(passwordInput).toHaveAttribute("type", "text");
    await userEvent.click(
      screen.getByRole("button", { name: "Masquer le mot de passe" }),
    );
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("prevents paste on the password confirmation field", () => {
    render(<AuthCard mode="register" variant="plain" />);

    const confirmPasswordInput = screen.getByLabelText(/confirmer le mot de passe/i);
    fireEvent.paste(confirmPasswordInput, {
      clipboardData: {
        getData: () => "SecurePass1!",
      },
    });

    expect(confirmPasswordInput).toHaveValue("");
  });
});

describe("auth navigation links", () => {
  beforeEach(() => {
    currentSearchParams = new URLSearchParams("next=/overview");
  });

  it("preserves next on the register link", () => {
    render(<RegisterLink />);

    expect(screen.getByRole("link", { name: /créer un compte/i })).toHaveAttribute(
      "href",
      "/register?next=%2Foverview",
    );
  });

  it("preserves next on the login link", () => {
    render(<LoginLink>Se connecter</LoginLink>);

    expect(screen.getByRole("link", { name: /se connecter/i })).toHaveAttribute(
      "href",
      "/login?next=%2Foverview",
    );
  });
});
