import { describe, expect, it, vi } from "vitest";
import { createAuthUseCases } from "./auth-use-cases";
import type { AuthRepository } from "@/domain/auth/auth-repository";
import type { SessionStore } from "@/domain/auth/session-store";

class FakeAuthRepository implements AuthRepository {
  async login() { throw new Error("Not implemented"); }
  async registerCandidate() { throw new Error("Not implemented"); }
  async logout() { return Promise.resolve(); }
  async refresh() { throw new Error("Not implemented"); }
  async linkedInOAuthCallback() { throw new Error("Not implemented"); }
  async me() { throw new Error("Not implemented"); }
}

class FakeSessionStore implements SessionStore {
  private store: Record<string, any> = {};
  saveSession(s: any) { this.store.session = s; }
  clearSession() { delete this.store.session; }
  getSession() { return this.store.session || null; }
  saveOAuthState(s: string) { this.store.state = s; }
  getOAuthState() { return this.store.state || null; }
}

const mockSession = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  user: {
    id: "candidate-1",
    email: "candidate@jobai.ch",
    name: "Candidate",
    role: "candidate",
  },
};

const mockUser = mockSession.user;

describe("createAuthUseCases", () => {
  it("delegates login to the auth repository", async () => {
    const repository = new FakeAuthRepository();
    const store = new FakeSessionStore();
    repository.login = vi.fn().mockResolvedValue(mockSession);
    const services = createAuthUseCases(repository, store);
    const session = await services.login({
      email: "candidate@jobai.ch",
      password: "secure-password",
    });

    expect(repository.login).toHaveBeenCalledWith({
      email: "candidate@jobai.ch",
      password: "secure-password",
    });
    expect(session.user.email).toBe("candidate@jobai.ch");
  });

  it("delegates LinkedIn OAuth callback to the auth repository", async () => {
    const repository = new FakeAuthRepository();
    const store = new FakeSessionStore();
    repository.linkedInOAuthCallback = vi.fn().mockResolvedValue({
      ...mockSession,
      isNewUser: true,
    });
    const services = createAuthUseCases(repository, store);
    const session = await services.linkedInOAuthCallback({
      code: "linkedin-code",
      redirectUri: "https://sovrum.ch/auth/linkedin/callback",
    });

    expect(repository.linkedInOAuthCallback).toHaveBeenCalledWith({
      code: "linkedin-code",
      redirectUri: "https://sovrum.ch/auth/linkedin/callback",
    });
    expect(session.isNewUser).toBe(true);
  });
});
