import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAuthUseCases } from "./auth-use-cases";
import { ConflictError, CsrfError, SessionExpiredError, UnauthorizedError } from "@/domain/auth/auth-errors";
import type { AuthSyncPublisher } from "@/domain/auth/auth-sync";
import type {
  AuthRepository,
  LinkedInOAuthAuthorization,
  LinkedInOAuthCallbackInput,
  LoginCredentials,
  RegisterCandidateInput,
  RequestPasswordResetInput,
  ResetPasswordInput,
  UploadAvatarInput,
  UpdateUserInput,
} from "@/domain/auth/auth-repository";
import type { AuthSession } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";

class FakeAuthRepository implements AuthRepository {
  login = vi.fn<(credentials: LoginCredentials) => Promise<AuthSession>>();
  registerCandidate = vi.fn<(input: RegisterCandidateInput) => Promise<AuthSession>>();
  requestPasswordReset = vi.fn<(input: RequestPasswordResetInput) => Promise<void>>();
  resetPassword = vi.fn<(input: ResetPasswordInput) => Promise<void>>();
  logout = vi.fn<() => Promise<void>>();
  refresh = vi.fn<(refreshToken: string) => Promise<AuthSession>>();
  getLinkedInAuthorizationUrl = vi.fn<(redirectUri: string) => Promise<LinkedInOAuthAuthorization>>();
  linkedInOAuthCallback = vi.fn<(input: LinkedInOAuthCallbackInput) => Promise<AuthSession & { isNewUser: boolean }>>();
  me = vi.fn<() => Promise<AuthSession["user"]>>();
  getAvatar = vi.fn<(userId: string) => Promise<null>>();
  uploadAvatar = vi.fn<(input: UploadAvatarInput) => Promise<AuthSession["user"]>>();
  updateUser = vi.fn<(userId: string, input: UpdateUserInput) => Promise<AuthSession["user"]>>();
}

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

class FakeAuthSyncPublisher implements AuthSyncPublisher {
  publish = vi.fn();
}

const mockSession = {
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
  },
} satisfies AuthSession;

const refreshedSession = {
  ...mockSession,
  accessToken: "new-access-token",
} satisfies AuthSession;

const authTokens = {
  accessToken: mockSession.accessToken,
  refreshToken: mockSession.refreshToken,
};

describe("createAuthUseCases", () => {
  let repository: FakeAuthRepository;
  let store: FakeSessionStore;
  let authSyncPublisher: FakeAuthSyncPublisher;
  let services: ReturnType<typeof createAuthUseCases>;

  beforeEach(() => {
    repository = new FakeAuthRepository();
    store = new FakeSessionStore();
    authSyncPublisher = new FakeAuthSyncPublisher();
    services = createAuthUseCases(repository, store, authSyncPublisher);
  });

  describe("login", () => {
    it("returns AuthTokens on success", async () => {
      repository.login.mockResolvedValue(mockSession);

      await expect(
        services.login({ email: "candidate@jobai.ch", password: "secure-password" }),
      ).resolves.toEqual(authTokens);
    });

    it("delegates valid credentials to the auth repository", async () => {
      repository.login.mockResolvedValue(mockSession);

      await services.login({ email: "candidate@jobai.ch", password: "secure-password" });

      expect(repository.login).toHaveBeenCalledWith({
        email: "candidate@jobai.ch",
        password: "secure-password",
      });
    });

    it("saves the returned session", async () => {
      repository.login.mockResolvedValue(mockSession);

      await services.login({ email: "candidate@jobai.ch", password: "secure-password" });

      expect(store.getSession()).toEqual(mockSession);
    });

    it("throws UnauthorizedError on 401", async () => {
      repository.login.mockRejectedValue(new UnauthorizedError());

      await expect(
        services.login({ email: "wrong@jobai.ch", password: "bad" }),
      ).rejects.toThrow(UnauthorizedError);
    });

    it("does not call the repository when email validation fails", async () => {
      await expect(
        services.login({ email: "invalid", password: "secure-password" }),
      ).rejects.toThrow();

      expect(repository.login).not.toHaveBeenCalled();
    });

    it("does not call the repository when password validation fails", async () => {
      await expect(
        services.login({ email: "candidate@jobai.ch", password: "" }),
      ).rejects.toThrow();

      expect(repository.login).not.toHaveBeenCalled();
    });
  });

  describe("registerCandidate", () => {
    it("returns user and tokens on success", async () => {
      const freemiumSession = {
        ...mockSession,
        user: {
          ...mockSession.user,
          email: "new@jobai.ch",
          name: "New Candidate",
          plan: "freemium",
        },
      } satisfies AuthSession;
      repository.registerCandidate.mockResolvedValue(freemiumSession);

      const result = await services.registerCandidate({
        email: "new@jobai.ch",
        username: "newcandidate",
        first_name: "New",
        last_name: "Candidate",
        password: "secure-password",
      });

      expect(result).toEqual({
        user: freemiumSession.user,
        tokens: {
          accessToken: freemiumSession.accessToken,
          refreshToken: freemiumSession.refreshToken,
        },
      });
      expect(result.user.plan).toBe("freemium");
      expect(store.getSession()).toEqual(freemiumSession);
    });

    it("throws ConflictError on 409", async () => {
      repository.registerCandidate.mockRejectedValue(new ConflictError());

      await expect(
        services.registerCandidate({
          email: "exists@jobai.ch",
          username: "existing",
          first_name: "Existing",
          last_name: "Candidate",
          password: "password",
        }),
      ).rejects.toThrow(ConflictError);
    });

    it("does not call the repository when validation fails", async () => {
      await expect(
        services.registerCandidate({
          email: "invalid",
          username: "",
          first_name: "",
          last_name: "",
          password: "",
        }),
      ).rejects.toThrow();

      expect(repository.registerCandidate).not.toHaveBeenCalled();
    });
  });

  describe("logout", () => {
    it("calls backend and clears the store", async () => {
      store.saveSession(mockSession);
      repository.logout.mockResolvedValue();

      await services.logout();

      expect(repository.logout).toHaveBeenCalledOnce();
      expect(store.getSession()).toBeNull();
      expect(authSyncPublisher.publish).toHaveBeenCalledWith({ type: "logout" });
    });

    it("clears the store when backend logout fails", async () => {
      store.saveSession(mockSession);
      repository.logout.mockRejectedValue(new Error("Backend unavailable"));

      await services.logout();

      expect(store.getSession()).toBeNull();
      expect(authSyncPublisher.publish).not.toHaveBeenCalled();
    });
  });

  describe("updateUser", () => {
    it("delegates to the repository and refreshes the stored session user", async () => {
      store.saveSession(mockSession);
      const updatedUser = {
        ...mockSession.user,
        email: mockSession.user.email,
        id: mockSession.user.id,
        name: "Updated User",
        first_name: "Updated",
        last_name: "User",
        username: "updated-user",
        role: mockSession.user.role,
      };
      repository.updateUser.mockResolvedValue(updatedUser);

      await expect(
        services.updateUser("candidate-1", {
          first_name: "Updated",
          last_name: "User",
          username: "updated-user",
        }),
      ).resolves.toEqual(updatedUser);

      expect(repository.updateUser).toHaveBeenCalledWith("candidate-1", {
        first_name: "Updated",
        last_name: "User",
        username: "updated-user",
      });
      expect(store.getSession()).toEqual({
        ...mockSession,
        user: updatedUser,
      });
    });
  });

  describe("uploadAvatar", () => {
    it("refreshes and stores the user returned after avatar upload", async () => {
      store.saveSession(mockSession);
      const updatedUser = { ...mockSession.user, avatar_url: "/api/v1/users/candidate-1/avatar" };
      repository.uploadAvatar.mockResolvedValue(updatedUser);

      await expect(
        services.uploadAvatar({
          contentType: "image/png",
          data: new Uint8Array([1, 2, 3]),
          filename: "avatar.png",
        }),
      ).resolves.toEqual(updatedUser);

      expect(repository.uploadAvatar).toHaveBeenCalledOnce();
      expect(store.getSession()).toEqual({ ...mockSession, user: updatedUser });
    });
  });

  describe("password reset", () => {
    it("delegates a valid forgot-password request without touching the session", async () => {
      repository.requestPasswordReset.mockResolvedValue();

      await services.requestPasswordReset({ email: "candidate@sovrum.ch" });

      expect(repository.requestPasswordReset).toHaveBeenCalledWith({
        email: "candidate@sovrum.ch",
      });
      expect(store.getSession()).toBeNull();
    });

    it("does not request a reset for invalid emails", async () => {
      await expect(services.requestPasswordReset({ email: "invalid" })).rejects.toThrow();

      expect(repository.requestPasswordReset).not.toHaveBeenCalled();
    });

    it("returns success when password reset delivery fails", async () => {
      repository.requestPasswordReset.mockRejectedValue(new Error("mail unavailable"));

      await expect(
        services.requestPasswordReset({ email: "candidate@sovrum.ch" }),
      ).resolves.toBeUndefined();
    });

    it("delegates a valid reset-password payload without creating a session", async () => {
      repository.resetPassword.mockResolvedValue();

      await services.resetPassword({
        password: "SecurePass123!",
        token: "reset-token",
      });

      expect(repository.resetPassword).toHaveBeenCalledWith({
        password: "SecurePass123!",
        token: "reset-token",
      });
      expect(store.getSession()).toBeNull();
    });

    it("blocks weak passwords before calling reset-password", async () => {
      await expect(
        services.resetPassword({ password: "weak", token: "reset-token" }),
      ).rejects.toThrow();

      expect(repository.resetPassword).not.toHaveBeenCalled();
    });
  });

  describe("refreshSession", () => {
    it("updates access token on success", async () => {
      store.saveSession(mockSession);
      repository.refresh.mockResolvedValue(refreshedSession);

      const result = await services.refreshSession();

      expect(repository.refresh).toHaveBeenCalledWith("refresh-token");
      expect(result).toEqual({
        accessToken: "new-access-token",
        refreshToken: "refresh-token",
      });
      expect(store.getSession()).toEqual(refreshedSession);
    });

    it("throws SessionExpiredError on 401", async () => {
      store.saveSession(mockSession);
      repository.refresh.mockRejectedValue(new SessionExpiredError());

      await expect(services.refreshSession()).rejects.toThrow(SessionExpiredError);
    });
  });

  describe("bootSession", () => {
    it("returns null when no session cookie exists", async () => {
      await expect(services.bootSession()).resolves.toBeNull();

      expect(repository.refresh).not.toHaveBeenCalled();
      expect(repository.me).not.toHaveBeenCalled();
    });

    it("validates a fresh session with its access token without refreshing", async () => {
      store.saveSession(mockSession);
      repository.me.mockResolvedValue(refreshedSession.user);

      const result = await services.bootSession();

      expect(result).toEqual(refreshedSession.user);
      expect(repository.me).toHaveBeenCalledOnce();
      expect(repository.refresh).not.toHaveBeenCalled();
      expect(store.getSession()).toEqual({
        ...mockSession,
        user: refreshedSession.user,
      });
    });

    it("does not log session or token data while booting", async () => {
      const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);

      try {
        store.saveSession(mockSession);
        repository.me.mockResolvedValue(refreshedSession.user);
        await services.bootSession();

        store.saveSession({ ...mockSession, accessToken: "" });
        repository.refresh.mockResolvedValue(refreshedSession);
        await services.bootSession();

        expect(logSpy).not.toHaveBeenCalled();
      } finally {
        logSpy.mockRestore();
      }
    });

    it("refreshes a restored session when its access token is no longer in memory", async () => {
      store.saveSession({ ...mockSession, accessToken: "" });
      repository.refresh.mockResolvedValue(refreshedSession);

      const result = await services.bootSession();

      expect(result).toEqual(refreshedSession.user);
      expect(repository.refresh).toHaveBeenCalledWith("refresh-token");
      expect(repository.me).not.toHaveBeenCalled();
      expect(store.getSession()).toEqual(refreshedSession);
    });

    it("clears state and returns null when refresh fails", async () => {
      store.saveSession({ ...mockSession, accessToken: "" });
      repository.refresh.mockRejectedValue(new SessionExpiredError());

      const result = await services.bootSession();

      expect(result).toBeNull();
      expect(store.getSession()).toBeNull();
      expect(repository.me).not.toHaveBeenCalled();
    });

    it("keeps the current session when backend validation fails for a non-auth reason", async () => {
      store.saveSession(mockSession);
      repository.me.mockRejectedValue(new Error("backend unavailable"));

      const result = await services.bootSession();

      expect(result).toEqual(mockSession.user);
      expect(store.getSession()).toEqual(mockSession);
      expect(repository.refresh).not.toHaveBeenCalled();
    });
  });

  describe("linkedInOAuth", () => {
    it("stores the backend state and returns its authorization URL", async () => {
      repository.getLinkedInAuthorizationUrl.mockResolvedValue({
        authorizationUrl: "https://www.linkedin.com/oauth/v2/authorization?state=backend-state",
        state: "backend-state",
      });

      await expect(
        services.startLinkedInOAuth({ redirectUri: "https://sovrum.ch/auth/linkedin/callback" }),
      ).resolves.toContain("linkedin.com/oauth");

      expect(repository.getLinkedInAuthorizationUrl).toHaveBeenCalledWith(
        "https://sovrum.ch/auth/linkedin/callback",
      );
      expect(store.getOAuthState()).toBe("backend-state");
    });

    it("returns tokens and isNewUser when state matches", async () => {
      store.saveOAuthState("valid-state");
      repository.linkedInOAuthCallback.mockResolvedValue({ ...mockSession, isNewUser: true });

      const result = await services.linkedInOAuth({
        code: "linkedin-code",
        redirectUri: "https://sovrum.ch/auth/linkedin/callback",
        state: "valid-state",
      });

      expect(repository.linkedInOAuthCallback).toHaveBeenCalledWith({
        code: "linkedin-code",
        redirectUri: "https://sovrum.ch/auth/linkedin/callback",
        state: "valid-state",
      });
      expect(result).toEqual({
        tokens: authTokens,
        isNewUser: true,
      });
      expect(store.getSession()).toEqual(mockSession);
      expect(store.getOAuthState()).toBeNull();
    });

    it("throws CsrfError when state mismatches", async () => {
      store.saveOAuthState("expected-state");

      await expect(
        services.linkedInOAuth({ code: "linkedin-code", redirectUri: "https://sovrum.ch/auth/linkedin/callback", state: "wrong-state" }),
      ).rejects.toThrow(CsrfError);

      expect(repository.linkedInOAuthCallback).not.toHaveBeenCalled();
    });
  });
});
