import { describe, expect, it, vi } from "vitest";
import { createAuthUseCases } from "./auth-use-cases";
import type { AuthRepository } from "@/domain/auth/auth-repository";

describe("createAuthUseCases", () => {
  it("delegates login to the auth repository", async () => {
    const repository: AuthRepository = {
      getCurrentSession: vi.fn(),
      login: vi.fn().mockResolvedValue({
        accessToken: "token",
        user: {
          id: "candidate-1",
          email: "candidate@jobai.ch",
          name: "Candidate",
          role: "candidate",
        },
      }),
      linkedInOAuthCallback: vi.fn(),
      registerCandidate: vi.fn(),
    };

    const services = createAuthUseCases(repository);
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
    const repository: AuthRepository = {
      getCurrentSession: vi.fn(),
      linkedInOAuthCallback: vi.fn().mockResolvedValue({
        accessToken: "token",
        isNewUser: true,
        user: {
          id: "candidate-1",
          email: "candidate@jobai.ch",
          name: "Candidate",
          role: "candidate",
        },
      }),
      login: vi.fn(),
      registerCandidate: vi.fn(),
    };

    const services = createAuthUseCases(repository);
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
