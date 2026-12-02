import React from "react";
import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LinkedInCallbackPage } from "./linkedin-callback-page";
import { showToast } from "@/shared/ui/toast";

const replace = vi.fn();
let currentSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => currentSearchParams,
}));

vi.mock("@/shared/ui/toast", () => ({
  showToast: vi.fn(),
}));

function renderCallback(search: string, callback = vi.fn()) {
  currentSearchParams = new URLSearchParams(search);
  window.history.replaceState(null, "", `/auth/linkedin/callback?${search}`);

  render(
    <LinkedInCallbackPage
      linkedInOAuthUseCase={{
        callback,
      }}
    />,
  );

  return callback;
}

describe("LinkedInCallbackPage", () => {
  beforeEach(() => {
    replace.mockReset();
    vi.mocked(showToast).mockReset();
    window.sessionStorage.clear();
  });

  it("rejects a CSRF state mismatch without calling the backend", async () => {
    window.sessionStorage.setItem("state", "expected-state");
    const callback = renderCallback("code=linkedin-code&state=wrong-state");

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/login");
    });

    expect(callback).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem("state")).toBeNull();
  });

  it("shows the Freemium welcome toast for a new user", async () => {
    window.sessionStorage.setItem("sovrum.auth.oauthState", "expected-state");
    const callback = renderCallback(
      "code=linkedin-code&state=expected-state",
      vi.fn().mockResolvedValue({ isNewUser: true }),
    );

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/overview");
    });

    expect(callback).toHaveBeenCalledWith(
      "linkedin-code",
      "http://localhost:3000/auth/linkedin/callback",
      "expected-state",
    );
    expect(showToast).toHaveBeenCalledWith("success", "Bienvenue, plan Freemium");
  });

  it("redirects existing users without the Freemium welcome toast", async () => {
    window.sessionStorage.setItem("sovrum.auth.oauthState", "expected-state");
    renderCallback(
      "code=linkedin-code&state=expected-state",
      vi.fn().mockResolvedValue({ isNewUser: false }),
    );

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/overview");
    });

    expect(showToast).not.toHaveBeenCalled();
  });

  it("handles D9 email conflicts with redirect and toast", async () => {
    window.sessionStorage.setItem("sovrum.auth.oauthState", "expected-state");
    renderCallback(
      "code=linkedin-code&state=expected-state",
      vi.fn().mockRejectedValue({
        code: "email_already_used",
        status: 409,
      }),
    );

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/login?reason=email_already_used");
    });

    expect(window.sessionStorage.getItem("sovrum.auth.oauthState")).toBeNull();
    expect(showToast).toHaveBeenCalledWith(
      "error",
      "Cette adresse email est déjà utilisée.",
    );
  });

  it("redirects LinkedIn access_denied errors to login", async () => {
    const callback = renderCallback("error=access_denied&state=expected-state");

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/login");
    });

    expect(callback).not.toHaveBeenCalled();
  });
});
