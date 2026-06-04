import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LinkedInButton } from "./linkedin-button";

describe("LinkedInButton", () => {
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
});
