import { beforeEach, describe, expect, it } from "vitest";
import type { AuthSession } from "@/domain/auth/auth-session";
import { SESSION_MARKER_COOKIE, SESSION_MARKER_VALUE } from "@/shared/auth/session-marker";
import { BrowserSessionStore } from "./browser-session-store";

const session = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  user: {
    id: "candidate-1",
    email: "candidate@sovrum.ch",
    name: "Candidate",
    username: "candidate",
    first_name: "Candidate",
    last_name: "Example",
    role: "candidate",
    plan: "freemium",
  },
} satisfies AuthSession;

describe("BrowserSessionStore", () => {
  beforeEach(() => {
    new BrowserSessionStore().clear();
    window.sessionStorage.clear();
  });

  it("stores the access token in module memory", () => {
    const store = new BrowserSessionStore();

    expect(store.getAccessToken()).toBeNull();

    store.setAccessToken("memory-token");

    expect(store.getAccessToken()).toBe("memory-token");
    expect(window.sessionStorage.getItem("sovrum.auth.session")).toBeNull();
  });

  it("saves a session with the access token persisted", () => {
    const store = new BrowserSessionStore();

    store.saveSession(session);

    expect(store.getAccessToken()).toBe("access-token");
    expect(store.getSession()).toEqual(session);
    expect(JSON.parse(window.sessionStorage.getItem("sovrum.auth.session") ?? "{}")).toEqual({
      accessToken: "access-token",
      refreshToken: "refresh-token",
      user: session.user,
    });
    expect(document.cookie).toContain(`${SESSION_MARKER_COOKIE}=${SESSION_MARKER_VALUE}`);
  });

  it("restores a persisted access token from storage", () => {
    window.sessionStorage.setItem("sovrum.auth.session", JSON.stringify(session));
    const store = new BrowserSessionStore();

    expect(store.getSession()).toEqual({
      accessToken: "access-token",
      refreshToken: "refresh-token",
      user: session.user,
    });
    expect(store.getAccessToken()).toBe("access-token");
    expect(window.sessionStorage.getItem("sovrum.auth.session")).toContain("access-token");
    expect(document.cookie).toContain(`${SESSION_MARKER_COOKIE}=${SESSION_MARKER_VALUE}`);
  });

  it("clears session and OAuth state", () => {
    const store = new BrowserSessionStore();
    store.saveSession(session);
    store.saveOAuthState("oauth-state");

    store.clear();

    expect(store.getAccessToken()).toBeNull();
    expect(store.getSession()).toBeNull();
    expect(store.getOAuthState()).toBeNull();
    expect(document.cookie).not.toContain(`${SESSION_MARKER_COOKIE}=${SESSION_MARKER_VALUE}`);
  });

  it("keeps OAuth state compatible with the legacy key", () => {
    const store = new BrowserSessionStore();
    window.sessionStorage.setItem("state", "legacy-oauth-state");

    expect(store.getOAuthState()).toBe("legacy-oauth-state");

    store.saveOAuthState("oauth-state");

    expect(store.getOAuthState()).toBe("oauth-state");
  });
});
