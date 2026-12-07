import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { describe, expect, it, vi } from "vitest";
import {
  AuthError,
  ForbiddenError,
  InvalidTokenError,
  SessionExpiredError,
} from "@/domain/auth/auth-errors";
import type { AuthSession } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";
import { HttpAuthRepository } from "./http-auth-repository";

class FakeSessionStore implements SessionStore {
  private session: AuthSession | null = null;
  private oauthState: string | null = null;

  saveSession(session: AuthSession) {
    this.session = session;
  }

  clearSession() {
    this.session = null;
  }

  getSession() {
    return this.session;
  }

  saveOAuthState(state: string) {
    this.oauthState = state;
  }

  getOAuthState() {
    return this.oauthState;
  }

  clearOAuthState() {
    this.oauthState = null;
  }
}

const session = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  user: {
    id: "candidate-1",
    email: "candidate@jobai.ch",
    name: "Candidate",
    username: "candidate",
    first_name: "Candidate",
    last_name: "Example",
    role: "candidate",
    plan: "freemium",
  },
} satisfies AuthSession;

const refreshedSession = {
  ...session,
  accessToken: "new-access-token",
  refreshToken: "__cookie_refresh_token__",
} satisfies AuthSession;

function createHarness() {
  const client = axios.create({ baseURL: "https://api.sovrum.test/api/v1" });
  const mock = new MockAdapter(client);
  const store = new FakeSessionStore();
  const onSessionExpired = vi.fn<(error: SessionExpiredError) => void>();
  const redirectToLogin = vi.fn<(url: string) => void>();
  const repository = new HttpAuthRepository({
    client,
    sessionStore: store,
    onSessionExpired,
    redirectToLogin,
  });

  return {
    client,
    mock,
    onSessionExpired,
    redirectToLogin,
    repository,
    store,
  };
}

describe("HttpAuthRepository", () => {
  it("submits login as OAuth2 form-urlencoded credentials", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/token").reply(200, { access_token: "access-token", token_type: "Bearer" });
    mock.onGet("/users/me").reply(200, session.user);

    await expect(
      repository.login({ email: "candidate@jobai.ch", password: "secure-password" }),
    ).resolves.toEqual({
      ...session,
      refreshToken: "__cookie_refresh_token__",
    });

    const request = mock.history.post[0];
    expect(request.url).toBe("/auth/token");
    expect(request.headers?.["Content-Type"]).toBe("application/x-www-form-urlencoded");
    expect(request.data.toString()).toBe("password=secure-password&username=candidate%40jobai.ch");
    const requestHeaders = mock.history.get[0].headers as unknown as {
      Authorization?: string;
      get?: (name: string) => string | undefined;
    };
    expect(requestHeaders.get?.("Authorization") ?? requestHeaders.Authorization).toBe("Bearer access-token");
  });

  it("registers with the backend DTO and sends the username", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/register").reply(201, {
      tokens: {
        access_token: "access-token",
        refresh_token: "server-only-refresh-token",
        token_type: "Bearer",
      },
      user: session.user,
    });

    await expect(
      repository.registerCandidate({
        email: "candidate@jobai.ch",
        username: "candidate",
        first_name: "Candidate",
        last_name: "Example",
        password: "SecurePass123!",
      }),
    ).resolves.toEqual({
      ...session,
      refreshToken: "__cookie_refresh_token__",
    });

    expect(JSON.parse(mock.history.post[0].data)).toEqual({
      email: "candidate@jobai.ch",
      first_name: "Candidate",
      last_name: "Example",
      password: "SecurePass123!",
      username: "candidate",
    });
  });

  it("completes LinkedIn callback from the nested backend token contract", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/linkedin/callback").reply(200, {
      is_new_user: true,
      tokens: {
        access_token: "linkedin-access-token",
        refresh_token: "server-only-refresh-token",
        token_type: "Bearer",
      },
    });
    mock.onGet("/users/me").reply(200, session.user);

    await expect(
      repository.linkedInOAuthCallback({
        code: "linkedin-code",
        redirectUri: "http://localhost:3000/auth/linkedin/callback",
        state: "oauth-state",
      }),
    ).resolves.toMatchObject({
      accessToken: "linkedin-access-token",
      isNewUser: true,
      refreshToken: "__cookie_refresh_token__",
    });
  });

  it("reads the backend token pair without exposing its refresh token", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/token").reply(200, {
      tokens: {
        access_token: "nested-access-token",
        refresh_token: "server-only-refresh-token",
        token_type: "Bearer",
      },
    });
    mock.onGet("/users/me").reply(200, session.user);

    await expect(
      repository.login({ email: "candidate@jobai.ch", password: "secure-password" }),
    ).resolves.toEqual({
      ...session,
      accessToken: "nested-access-token",
      refreshToken: "__cookie_refresh_token__",
    });
  });

  it("maps register conflict and validation responses", async () => {
    const { mock, repository } = createHarness();

    mock.onPost("/auth/register").replyOnce(409, { code: "email_already_used" });
    await expect(
      repository.registerCandidate({
        email: "candidate@jobai.ch",
        username: "candidate",
        first_name: "Candidate",
        last_name: "Example",
        password: "secure-password",
      }),
    ).rejects.toMatchObject({
      code: "email_already_used",
      message: "Cette adresse email est déjà utilisée.",
    });

    mock.onPost("/auth/register").replyOnce(422);
    await expect(
      repository.registerCandidate({
        email: "candidate@jobai.ch",
        username: "candidate",
        first_name: "Candidate",
        last_name: "Example",
        password: "secure-password",
      }),
    ).rejects.toThrow(AuthError);
  });

  it("maps invalid password payloads to a generic auth error without leaking criteria", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/token").reply(422, {
      detail: [{ loc: ["body", "password"], msg: "password requires entropy" }],
    });

    await expect(
      repository.login({ email: "candidate@jobai.ch", password: "invalid" }),
    ).rejects.toThrow("Invalid auth payload");
  });

  it("posts forgot-password requests without auth refresh", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/password/forgot").reply(204);

    await expect(
      repository.requestPasswordReset({ email: "candidate@sovrum.ch" }),
    ).resolves.toBeUndefined();

    expect(mock.history.post[0].url).toBe("/auth/password/forgot");
    expect(JSON.parse(mock.history.post[0].data)).toEqual({
      email: "candidate@sovrum.ch",
    });
  });

  it("posts reset-password as new_password and maps invalid payloads", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/password/reset").replyOnce(204);
    mock.onPost("/auth/password/reset").replyOnce(422);

    await expect(
      repository.resetPassword({ password: "SecurePass123!", token: "reset-token" }),
    ).resolves.toBeUndefined();
    expect(mock.history.post[0].url).toBe("/auth/password/reset");
    expect(JSON.parse(mock.history.post[0].data)).toEqual({
      new_password: "SecurePass123!",
      token: "reset-token",
    });

    await expect(
      repository.resetPassword({ password: "SecurePass123!", token: "bad-token" }),
    ).rejects.toThrow(AuthError);
  });

  it("maps an expired or consumed reset token to InvalidTokenError", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/password/reset").reply(400);

    await expect(
      repository.resetPassword({ password: "SecurePass123!", token: "expired-token" }),
    ).rejects.toThrow(InvalidTokenError);
  });

  it("uses credentials for refresh and accepts a 204 logout", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/auth/refresh").reply(200, { access_token: "new-access-token", token_type: "Bearer" });
    mock.onGet("/users/me").reply(200, session.user);
    mock.onPost("/auth/logout").reply(204);

    await expect(repository.refresh("refresh-token")).resolves.toEqual(refreshedSession);
    await expect(repository.logout()).resolves.toBeUndefined();

    expect(mock.history.post[0].url).toBe("/auth/refresh");
    expect(mock.history.post[0].withCredentials).toBe(true);
    expect(mock.history.post[1].url).toBe("/auth/logout");
  });

  it("patches the current user profile payload", async () => {
    const { mock, repository } = createHarness();
    mock.onPatch("/users/me").reply(200, session.user);

    await expect(
      repository.updateUser("candidate-1", {
        first_name: "Updated",
        last_name: "Candidate",
        username: "updated-candidate",
      }),
    ).resolves.toEqual(session.user);

    expect(JSON.parse(mock.history.patch[0].data)).toEqual({
      first_name: "Updated",
      last_name: "Candidate",
      username: "updated-candidate",
    });
  });

  it("maps a forbidden self-update response to ForbiddenError", async () => {
    const { mock, repository } = createHarness();
    mock.onPatch("/users/me").reply(403, {
      code: "insufficient_permissions",
      detail: "Insufficient permissions",
    });

    await expect(
      repository.updateUser("candidate-1", { last_name: "Candidate" }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("uploads the avatar and refreshes the current user", async () => {
    const { mock, repository, store } = createHarness();
    store.saveSession(session);
    const updatedUser = { ...session.user, avatar_url: "/api/v1/users/candidate-1/avatar" };
    mock.onPost("/users/me/avatar").reply(201, {
      content_type: "image/png",
      key: "avatars/candidate-1/avatar.png",
      size: 3,
      url: updatedUser.avatar_url,
    });
    mock.onGet("/users/me").reply(200, updatedUser);

    await expect(
      repository.uploadAvatar({
        contentType: "image/png",
        data: new Uint8Array([1, 2, 3]),
        filename: "avatar.png",
      }),
    ).resolves.toEqual(updatedUser);

    expect(mock.history.post[0].url).toBe("/users/me/avatar");
    expect(mock.history.get.at(-1)?.url).toBe("/users/me");
  });

  it("downloads the protected avatar with the authenticated request", async () => {
    const { mock, repository, store } = createHarness();
    store.saveSession(session);
    mock.onGet("/users/candidate-1/avatar").reply(200, new Uint8Array([1, 2, 3]).buffer, {
      "content-type": "image/png",
    });

    await expect(repository.getAvatar("candidate-1")).resolves.toEqual({
      contentType: "image/png",
      data: new Uint8Array([1, 2, 3]),
    });
    const requestHeaders = mock.history.get[0].headers as unknown as {
      Authorization?: string;
      get?: (name: string) => string | undefined;
    };
    expect(requestHeaders.get?.("Authorization") ?? requestHeaders.Authorization).toBe("Bearer access-token");

    mock.onGet("/users/candidate-1/avatar").reply(404);
    await expect(repository.getAvatar("candidate-1")).resolves.toBeNull();
  });

  it("refreshes once and replays /users/me after a 401", async () => {
    const { mock, repository, store } = createHarness();
    store.saveSession(session);

    mock.onPost("/auth/refresh").reply(200, { access_token: "new-access-token", token_type: "Bearer" });
    mock
      .onGet("/users/me")
      .replyOnce(401)
      .onGet("/users/me")
      .reply(200, refreshedSession.user);

    await expect(repository.me()).resolves.toEqual(refreshedSession.user);

    expect(mock.history.post).toHaveLength(1);
    expect(mock.history.post[0].url).toBe("/auth/refresh");
    expect(mock.history.get).toHaveLength(2);
    expect(mock.history.get[1].headers?.Authorization).toBe("Bearer new-access-token");
    expect(store.getSession()).toEqual(refreshedSession);
  });

  it("purges session, notifies expiration, redirects, and propagates when refresh fails", async () => {
    const { mock, onSessionExpired, redirectToLogin, repository, store } = createHarness();
    store.saveSession(session);

    mock.onPost("/auth/refresh").reply(401);
    mock.onGet("/users/me").replyOnce(401);

    await expect(repository.me()).rejects.toThrow(SessionExpiredError);

    expect(mock.history.post).toHaveLength(1);
    expect(store.getSession()).toBeNull();
    expect(onSessionExpired).toHaveBeenCalledOnce();
    expect(redirectToLogin).toHaveBeenCalledWith("/login?reason=session_expired");
  });

  it("uses single-flight refresh for simultaneous 401 responses", async () => {
    const { mock, repository, store } = createHarness();
    store.saveSession(session);

    mock.onPost("/auth/refresh").reply(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      return [200, { access_token: "new-access-token", token_type: "Bearer" }];
    });
    mock
      .onGet("/users/me")
      .replyOnce(401)
      .onGet("/users/me")
      .replyOnce(401)
      .onGet("/users/me")
      .replyOnce(401)
      .onGet("/users/me")
      .replyOnce(401)
      .onGet("/users/me")
      .replyOnce(401)
      .onGet("/users/me")
      .reply(200, refreshedSession.user);

    const results = await Promise.all([
      repository.me(),
      repository.me(),
      repository.me(),
      repository.me(),
      repository.me(),
    ]);

    expect(results).toEqual([
      refreshedSession.user,
      refreshedSession.user,
      refreshedSession.user,
      refreshedSession.user,
      refreshedSession.user,
    ]);
    expect(mock.history.post.filter((request) => request.url === "/auth/refresh")).toHaveLength(1);
  });

  it("does not trigger refresh for /auth/refresh failures", async () => {
    const { mock, repository, store } = createHarness();
    store.saveSession(session);
    mock.onPost("/auth/refresh").reply(401);

    await expect(repository.refresh("refresh-token")).rejects.toThrow(SessionExpiredError);

    expect(mock.history.post.filter((request) => request.url === "/auth/refresh")).toHaveLength(1);
  });

  it("treats a 401 after local logout as a strict expired session", async () => {
    const { mock, onSessionExpired, redirectToLogin, repository, store } = createHarness();
    store.clearSession();
    mock.onGet("/users/me").replyOnce(401);

    await expect(repository.me()).rejects.toThrow(SessionExpiredError);

    expect(mock.history.post.filter((request) => request.url === "/auth/refresh")).toHaveLength(0);
    expect(onSessionExpired).toHaveBeenCalledOnce();
    expect(redirectToLogin).toHaveBeenCalledWith("/login?reason=session_expired");
  });
});
