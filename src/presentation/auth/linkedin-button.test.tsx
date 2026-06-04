import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { env } from "@/shared/config/env";
import { LinkedInButton } from "./linkedin-button";

describe("LinkedInButton", () => {
  afterEach(() => {
    env.apiBaseUrl = undefined;
  });

  it("stores OAuth state and navigates to the LinkedIn auth endpoint", async () => {
    const navigate = vi.fn();
    render(
      <LinkedInButton
        createState={() => "fixed-state"}
        navigate={navigate}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /continuer avec linkedin/i }));

    expect(window.sessionStorage.getItem("sovrum.auth.oauthState")).toBe("fixed-state");
    expect(window.sessionStorage.getItem("state")).toBe("fixed-state");
    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate.mock.calls[0][0]).toContain("/auth/linkedin");
    expect(navigate.mock.calls[0][0]).toContain("state=fixed-state");
    expect(navigate.mock.calls[0][0]).toContain(
      "redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fauth%2Flinkedin%2Fcallback",
    );
  });

  it("keeps redirect_uri on the browser origin when the API base URL is configured", async () => {
    const navigate = vi.fn();
    env.apiBaseUrl = "https://api.sovrum.test/api/v1";

    render(<LinkedInButton createState={() => "fixed-state"} navigate={navigate} />);

    await userEvent.click(screen.getByRole("button", { name: /continuer avec linkedin/i }));

    expect(navigate.mock.calls[0][0]).toContain("https://api.sovrum.test/api/v1/auth/linkedin");
    expect(decodeURIComponent(navigate.mock.calls[0][0])).toContain(
      "redirect_uri=http://localhost:3000/auth/linkedin/callback",
    );
  });
});
