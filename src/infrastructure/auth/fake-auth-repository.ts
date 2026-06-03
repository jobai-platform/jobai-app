import type { AuthSession } from "@/domain/auth/auth-session";
import type {
  AuthRepository,
  LinkedInOAuthCallbackInput,
  LinkedInOAuthCallbackResult,
  LoginCredentials,
  RegisterCandidateInput,
} from "@/domain/auth/auth-repository";

const demoSession: AuthSession = {
  accessToken: "fake-session-token",
  refreshToken: "fake-refresh-token",
  user: {
    id: "candidate-demo",
    email: "candidate@jobai.ch",
    name: "Candidate Demo",
    role: "candidate",
    plan: "freemium",
  },
};

export class FakeAuthRepository implements AuthRepository {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    return {
      ...demoSession,
      user: {
        ...demoSession.user,
        email: credentials.email,
      },
    };
  }

  async registerCandidate(input: RegisterCandidateInput): Promise<AuthSession> {
    return {
      ...demoSession,
      user: {
        ...demoSession.user,
        email: input.email,
        name: `${input.first_name} ${input.last_name}`,
      },
    };
  }

  async logout(): Promise<void> {
    return Promise.resolve();
  }

  async refresh(refreshToken: string): Promise<AuthSession> {
    return {
      ...demoSession,
      accessToken: "fake-refreshed-session-token",
      refreshToken,
    };
  }

  async me(): Promise<AuthSession["user"]> {
    return demoSession.user;
  }

  async linkedInOAuthCallback(
    input: LinkedInOAuthCallbackInput,
  ): Promise<LinkedInOAuthCallbackResult> {
    return {
      ...demoSession,
      isNewUser: input.code.startsWith("new"),
    };
  }
}
