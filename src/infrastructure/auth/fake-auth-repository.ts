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
  user: {
    id: "candidate-demo",
    email: "candidate@jobai.ch",
    name: "Candidate Demo",
    role: "candidate",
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
        name: input.name,
      },
    };
  }

  async getCurrentSession(): Promise<AuthSession | null> {
    return demoSession;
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
