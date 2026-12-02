import type { AuthSession } from "@/domain/auth/auth-session";
import type {
  AuthRepository,
  LinkedInOAuthCallbackInput,
  LinkedInOAuthCallbackResult,
  LoginCredentials,
  RegisterCandidateInput,
  RequestPasswordResetInput,
  ResetPasswordInput,
  UploadAvatarInput,
  UpdateUserInput,
} from "@/domain/auth/auth-repository";
import { InvalidTokenError } from "@/domain/auth/auth-errors";

const demoSession: AuthSession = {
  accessToken: "fake-session-token",
  refreshToken: "fake-refresh-token",
  user: {
    id: "candidate-demo",
    email: "candidate@jobai.ch",
    name: "Candidate Demo",
    username: "candidate-demo",
    first_name: "Candidate",
    last_name: "Demo",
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
        username: input.username,
        first_name: input.first_name,
        last_name: input.last_name,
      },
    };
  }

  async requestPasswordReset(input: RequestPasswordResetInput): Promise<void> {
    void input;
    return Promise.resolve();
  }

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    if (input.token === "expired-token" || input.token === "invalid-token") {
      throw new InvalidTokenError();
    }

    if (input.token === "network-error-token") {
      throw new Error("Simulated reset-password network error");
    }

    return Promise.resolve();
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

  async getLinkedInAuthorizationUrl(redirectUri: string) {
    return {
      authorizationUrl: `https://www.linkedin.com/oauth/v2/authorization?redirect_uri=${encodeURIComponent(redirectUri)}`,
      state: "fake-linkedin-state",
    };
  }

  async me(): Promise<AuthSession["user"]> {
    return demoSession.user;
  }

  async getAvatar(userId: string) {
    void userId;
    return null;
  }

  async uploadAvatar(input: UploadAvatarInput): Promise<AuthSession["user"]> {
    void input;
    return demoSession.user;
  }

  async updateUser(userId: string, input: UpdateUserInput): Promise<AuthSession["user"]> {
    void userId;
    return {
      ...demoSession.user,
      username: input.username ?? demoSession.user.username,
      first_name: input.first_name ?? demoSession.user.first_name,
      last_name: input.last_name ?? demoSession.user.last_name,
      name: [input.first_name ?? demoSession.user.first_name, input.last_name ?? demoSession.user.last_name]
        .filter(Boolean)
        .join(" "),
    };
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
