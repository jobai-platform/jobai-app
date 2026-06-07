import { z } from "zod";
import type {
  AuthRepository,
  LoginCredentials,
  RegisterCandidateInput,
  RequestPasswordResetInput,
  ResetPasswordInput,
} from "@/domain/auth/auth-repository";
import type { AuthSyncPublisher } from "@/domain/auth/auth-sync";
import { CsrfError, SessionExpiredError } from "@/domain/auth/auth-errors";
import type { AuthSession, AuthTokens } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerCandidateSchema = z.object({
  email: z.string().email(),
  username: z.string(),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  password: z.string().min(1),
});

const passwordSchema = z
  .string()
  .min(12)
  .regex(/[A-Z]/)
  .regex(/\d/)
  .regex(/[^A-Za-z0-9]/);

const requestPasswordResetSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: passwordSchema,
});

const linkedInOAuthSchema = z.object({
  code: z.string().min(1),
  redirectUri: z.string().min(1),
  state: z.string().min(1),
});

const linkedInOAuthStartSchema = z.object({
  state: z.string().min(1),
});

function toTokens(session: AuthSession): AuthTokens {
  return {
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
  };
}

const noopAuthSyncPublisher: AuthSyncPublisher = {
  publish: () => undefined,
};

export function createAuthUseCases(
  authRepository: AuthRepository,
  sessionStore: SessionStore,
  authSyncPublisher: AuthSyncPublisher = noopAuthSyncPublisher,
) {
  return {
    login: async (credentials: LoginCredentials) => {
      loginSchema.parse(credentials);
      const session = await authRepository.login(credentials);
      sessionStore.saveSession(session);
      return toTokens(session);
    },
    registerCandidate: async (input: RegisterCandidateInput) => {
      registerCandidateSchema.parse(input);
      const session = await authRepository.registerCandidate(input);
      sessionStore.saveSession(session);
      return {
        user: session.user,
        tokens: toTokens(session),
      };
    },
    requestPasswordReset: async (input: RequestPasswordResetInput) => {
      const parsed = requestPasswordResetSchema.parse(input);
      try {
        await authRepository.requestPasswordReset(parsed);
      } catch {
        return;
      }
    },
    resetPassword: async (input: ResetPasswordInput) => {
      const parsed = resetPasswordSchema.parse(input);
      await authRepository.resetPassword(parsed);
    },
    logout: async () => {
      try {
        await authRepository.logout();
        try {
          authSyncPublisher.publish({ type: "logout" });
        } catch {
          // Multi-tab sync must never break local logout.
        }
      } catch {
        // Logout must remain local-first even when the backend is unavailable.
      } finally {
        sessionStore.clearSession();
      }
    },
    refreshSession: async () => {
      const session = sessionStore.getSession();
      if (!session) {
        throw new SessionExpiredError("No refresh session available");
      }

      const refreshedSession = await authRepository.refresh(session.refreshToken);
      sessionStore.saveSession(refreshedSession);
      return toTokens(refreshedSession);
    },
    bootSession: async () => {
      const session = sessionStore.getSession();
      if (!session) return null;

      try {
        const refreshedSession = await authRepository.refresh(session.refreshToken);
        sessionStore.saveSession(refreshedSession);
        return await authRepository.me();
      } catch {
        sessionStore.clearSession();
        return null;
      }
    },
    getCurrentSession: async () => sessionStore.getSession(),
    startLinkedInOAuth: async (input: { state: string }) => {
      const parsed = linkedInOAuthStartSchema.parse(input);
      sessionStore.saveOAuthState(parsed.state);
      return parsed.state;
    },
    linkedInOAuth: async (input: { code: string; redirectUri: string; state: string }) => {
      const parsed = linkedInOAuthSchema.parse(input);
      const savedState = sessionStore.getOAuthState();
      if (!savedState || savedState !== parsed.state) {
        throw new CsrfError();
      }

      const result = await authRepository.linkedInOAuthCallback({
        code: parsed.code,
        redirectUri: parsed.redirectUri,
        state: parsed.state,
      });
      const session = {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: result.user,
      };
      sessionStore.saveSession(session);
      sessionStore.clearOAuthState();
      return {
        tokens: toTokens(result),
        isNewUser: result.isNewUser,
      };
    },
  };
}
