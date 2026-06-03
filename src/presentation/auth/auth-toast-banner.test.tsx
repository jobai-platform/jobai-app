import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { showToast } from "@/shared/ui/toast";
import { AuthToastBanner } from "./auth-toast-banner";

const replace = vi.fn();
let currentPathname = "/login";
let currentSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  usePathname: () => currentPathname,
  useRouter: () => ({ replace }),
  useSearchParams: () => currentSearchParams,
}));

vi.mock("@/shared/ui/toast", () => ({
  showToast: vi.fn(),
}));

describe("AuthToastBanner", () => {
  beforeEach(() => {
    currentPathname = "/login";
    currentSearchParams = new URLSearchParams();
    replace.mockReset();
    vi.mocked(showToast).mockReset();
  });

  it("reads session_expired reason and purges the URL", async () => {
    currentSearchParams = new URLSearchParams("reason=session_expired");
    render(<AuthToastBanner />);

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith(
        "error",
        "Session expirée. Connecte-toi à nouveau.",
      );
    });
    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("supports password reset success and email conflict reasons", async () => {
    currentPathname = "/register";
    currentSearchParams = new URLSearchParams("reason=password_reset_success");
    const { rerender } = render(<AuthToastBanner />);

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith(
        "success",
        "Mot de passe réinitialisé. Connecte-toi avec ton nouveau mot de passe.",
      );
    });
    expect(replace).toHaveBeenCalledWith("/register");

    replace.mockReset();
    vi.mocked(showToast).mockReset();
    currentSearchParams = new URLSearchParams("reason=email_already_used");
    rerender(<AuthToastBanner />);

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith(
        "error",
        "Cette adresse email est déjà utilisée.",
      );
    });
    expect(replace).toHaveBeenCalledWith("/register");
  });
});
