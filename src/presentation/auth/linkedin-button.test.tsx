import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LinkedInButton } from "./linkedin-button";

describe("LinkedInButton", () => {
  it("navigates to the authorization URL returned by the backend", async () => {
    const navigate = vi.fn();
    const startOAuth = vi.fn().mockResolvedValue(
      "https://www.linkedin.com/oauth/v2/authorization?state=backend-state",
    );
    render(
      <LinkedInButton
        navigate={navigate}
        startOAuth={startOAuth}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /continuer avec linkedin/i }));

    expect(startOAuth).toHaveBeenCalledWith("http://localhost:3000/auth/linkedin/callback");
    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith(
      "https://www.linkedin.com/oauth/v2/authorization?state=backend-state",
    );
  });
});
