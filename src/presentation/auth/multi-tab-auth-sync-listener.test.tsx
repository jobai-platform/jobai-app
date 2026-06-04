import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MultiTabAuthSyncListener } from "./multi-tab-auth-sync-listener";

const replace = vi.fn();
type AuthSyncHandler = (message: { type: "login" } | { type: "logout" }) => void;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

describe("MultiTabAuthSyncListener", () => {
  beforeEach(() => {
    replace.mockReset();
  });

  it("clears session and redirects to login on logout events", async () => {
    const clearSession = vi.fn();
    const clearOAuthState = vi.fn();
    const subscribe = vi.fn<(handler: AuthSyncHandler) => () => void>(() => vi.fn());

    render(
      <MultiTabAuthSyncListener
        subscribe={subscribe}
        sessionStore={{ clearSession, clearOAuthState } as never}
      />,
    );

    const handler = subscribe.mock.calls[0]?.[0] as
      | ((message: { type: "login" } | { type: "logout" }) => void)
      | undefined;

    if (!handler) {
      throw new Error("Missing auth sync handler");
    }
    handler({ type: "logout" });

    await waitFor(() => {
      expect(clearSession).toHaveBeenCalledOnce();
      expect(clearOAuthState).toHaveBeenCalledOnce();
      expect(replace).toHaveBeenCalledWith("/login");
    });
  });

  it("ignores login events", () => {
    const clearSession = vi.fn();
    const clearOAuthState = vi.fn();
    const subscribe = vi.fn<(handler: AuthSyncHandler) => () => void>(() => vi.fn());

    render(
      <MultiTabAuthSyncListener
        subscribe={subscribe}
        sessionStore={{ clearSession, clearOAuthState } as never}
      />,
    );

    const handler = subscribe.mock.calls[0]?.[0] as
      | ((message: { type: "login" } | { type: "logout" }) => void)
      | undefined;

    if (!handler) {
      throw new Error("Missing auth sync handler");
    }
    handler({ type: "login" });

    expect(clearSession).not.toHaveBeenCalled();
    expect(clearOAuthState).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});
