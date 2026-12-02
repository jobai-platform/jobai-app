import { z } from "zod";
import type {
  AuthRepository,
  LoginCredentials,
  RegisterCandidateInput,
  UploadAvatarInput,
  UpdateUserInput,
} from "@/domain/auth/auth-repository";
import type { AuthSyncPublisher } from "@/domain/auth/auth-sync";
import { CsrfError, SessionExpiredError } from "@/domain/auth/auth-errors";
import type { AuthSession, AuthTokens } from "@/domain/auth/auth-session";
import type { AuthUser } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";
import {
  RequestPasswordResetUseCase,
  ResetPasswordUseCase,
} from "./password-reset-use-cases";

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

const linkedInOAuthSchema = z.object({
  code: z.string().min(1),
  redirectUri: z.string().min(1),
  state: z.string().min(1),
});

const linkedInOAuthStartSchema = z.object({
  redirectUri: z.string().url(),
});

function toTokens(session: AuthSession): AuthTokens {
  return {
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
  };
}

function notifyUserUpdated(user: AuthUser) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sovrum:user-updated", { detail: user }));
  }
}

const noopAuthSyncPublisher: AuthSyncPublisher = {
  publish: () => undefined,
};

export function createAuthUseCases(
  authRepository: AuthRepository,
  sessionStore: SessionStore,
  authSyncPublisher: AuthSyncPublisher = noopAuthSyncPublisher,
) {
  const requestPasswordResetUseCase = new RequestPasswordResetUseCase(authRepository);
  const resetPasswordUseCase = new ResetPasswordUseCase(authRepository);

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
    requestPasswordReset: requestPasswordResetUseCase.execute.bind(requestPasswordResetUseCase),
    resetPassword: resetPasswordUseCase.execute.bind(resetPasswordUseCase),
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
        if (session.accessToken) {
          const user = await authRepository.me();
          sessionStore.saveSession({ ...session, user });
          console.log('Session User', user);
          return user;
        }

        console.log(`Session Access Token: ${session.accessToken}`);

        const refreshedSession = await authRepository.refresh(session.refreshToken);
        sessionStore.saveSession(refreshedSession);
        return refreshedSession.user;
      } catch (error) {
        if (error instanceof SessionExpiredError) {
          sessionStore.clearSession();
          return null;
        }

        return session.user;
      }
    },
    getCurrentSession: async () => sessionStore.getSession(),
    getAvatar: (userId: string) => authRepository.getAvatar(userId),
    uploadAvatar: async (input: UploadAvatarInput) => {
      const updatedUser = await authRepository.uploadAvatar(input);
      const session = sessionStore.getSession();
      if (session && session.user.id === updatedUser.id) {
        sessionStore.saveSession({ ...session, user: updatedUser });
      }
      notifyUserUpdated(updatedUser);
      return updatedUser;
    },
    updateUser: async (userId: string, input: UpdateUserInput) => {
      const updatedUser = await authRepository.updateUser(userId, input);
      const session = sessionStore.getSession();
      if (session && session.user.id === userId) {
        sessionStore.saveSession({
          ...session,
          user: updatedUser,
        });
      }
      notifyUserUpdated(updatedUser);
      return updatedUser;
    },
    startLinkedInOAuth: async (input: { redirectUri: string }) => {
      const parsed = linkedInOAuthStartSchema.parse(input);
      const authorization = await authRepository.getLinkedInAuthorizationUrl(parsed.redirectUri);
      sessionStore.saveOAuthState(authorization.state);
      return authorization.authorizationUrl;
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
