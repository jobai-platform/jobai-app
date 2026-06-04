import React, { StrictMode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthSession } from "@/domain/auth/auth-session";
import { showToast } from "@/shared/ui/toast";
import { AuthToastBanner } from "./auth-toast-banner";
import { RequireAuth } from "./require-auth";
import type { AuthSessionUseCases } from "./use-auth-session";

const replace = vi.fn();
let currentPathname = "/app";
let currentSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  usePathname: () => currentPathname,
  useRouter: () => ({ replace }),
  useSearchParams: () => currentSearchParams,
}));

vi.mock("@/shared/ui/toast", () => ({
  showToast: vi.fn(),
}));

const authSession = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  user: {
    id: "candidate-1",
    email: "candidate@jobai.ch",
    name: "Candidate",
    role: "candidate",
    plan: "freemium",
  },
} satisfies AuthSession;

function createUseCases(session: AuthSession | null, bootSessionUseCase = vi.fn()) {
  return {
    bootSessionUseCase,
    getCurrentSessionUseCase: vi.fn().mockResolvedValue(session),
    logoutUseCase: vi.fn(),
  } satisfies AuthSessionUseCases;
}

describe("RequireAuth", () => {
  beforeEach(() => {
    replace.mockReset();
    vi.mocked(showToast).mockReset();
    currentPathname = "/app";
    currentSearchParams = new URLSearchParams();
  });

  it("shows a loading state while booting the session", () => {
    const useCases = createUseCases(
      null,
      vi.fn().mockImplementation(() => new Promise(() => undefined)),
    );

    render(
      <RequireAuth authSessionUseCases={useCases}>
        <p>Protected content</p>
      </RequireAuth>,
    );

    expect(screen.getByText("Vérification de la session...")).toBeInTheDocument();
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated app routes to login with next", async () => {
    currentPathname = "/app/profile";
    currentSearchParams = new URLSearchParams("tab=cv");
    const useCases = createUseCases(null, vi.fn().mockResolvedValue(null));

    render(
      <RequireAuth authSessionUseCases={useCases}>
        <p>Protected content</p>
      </RequireAuth>,
    );

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith(
        "/login?next=%2Fapp%2Fprofile%3Ftab%3Dcv",
      );
    });
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("redirects expired sessions to login with a sober reason", async () => {
    currentPathname = "/app/search-agent";
    const useCases = {
      bootSessionUseCase: vi.fn().mockResolvedValue(null),
      getCurrentSessionUseCase: vi
        .fn()
        .mockResolvedValueOnce(authSession)
        .mockResolvedValueOnce(null),
      logoutUseCase: vi.fn(),
    } satisfies AuthSessionUseCases;

    render(
      <RequireAuth authSessionUseCases={useCases}>
        <p>Protected content</p>
      </RequireAuth>,
    );

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith(
        "/login?next=%2Fapp%2Fsearch-agent&reason=session_expired",
      );
    });
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("renders children when a session is available", async () => {
    const useCases = createUseCases(authSession, vi.fn().mockResolvedValue(authSession.user));

    render(
      <RequireAuth authSessionUseCases={useCases}>
        <p>Protected content</p>
      </RequireAuth>,
    );

    expect(await screen.findByText("Protected content")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it("boots the session once in React strict mode", async () => {
    const bootSessionUseCase = vi.fn().mockResolvedValue(authSession.user);
    const useCases = createUseCases(authSession, bootSessionUseCase);

    render(
      <StrictMode>
        <RequireAuth authSessionUseCases={useCases}>
          <p>Protected content</p>
        </RequireAuth>
      </StrictMode>,
    );

    expect(await screen.findByText("Protected content")).toBeInTheDocument();
    expect(bootSessionUseCase).toHaveBeenCalledOnce();
  });
});

describe("AuthToastBanner", () => {
  beforeEach(() => {
    vi.mocked(showToast).mockReset();
    currentSearchParams = new URLSearchParams();
  });

  it("shows the session expired toast from the reason query param", async () => {
    currentSearchParams = new URLSearchParams("reason=session_expired");

    render(<AuthToastBanner />);

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith(
        "error",
        "Session expirée. Connecte-toi à nouveau.",
      );
    });
  });

  it("shows the logged out toast from the reason query param", async () => {
    currentSearchParams = new URLSearchParams("reason=logged_out");

    render(<AuthToastBanner />);

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith("success", "Déconnexion effectuée.");
    });
  });
});
