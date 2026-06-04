import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { SingleFlightRefreshGuard } from "@/application/auth/single-flight-refresh-guard";
import {
  AuthError,
  ConflictError,
  SessionExpiredError,
  UnauthorizedError,
} from "@/domain/auth/auth-errors";
import type {
  AuthRepository,
  LinkedInOAuthCallbackInput,
  LinkedInOAuthCallbackResult,
  LoginCredentials,
  RegisterCandidateInput,
} from "@/domain/auth/auth-repository";
import type { AuthSession, AuthUser } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";
import { env } from "@/shared/config/env";

type AuthSessionDto = {
  accessToken?: string;
  refreshToken?: string;
  access_token?: string;
  refresh_token?: string;
  user: AuthUser;
};

type LinkedInOAuthCallbackDto = AuthSessionDto & {
  isNewUser?: boolean;
  is_new_user?: boolean;
};

type AuthRetryConfig = InternalAxiosRequestConfig & {
  _authRetry?: boolean;
  skipAuthRefresh?: boolean;
};

export type HttpAuthRepositoryOptions = {
  client?: AxiosInstance;
  sessionStore: SessionStore;
  refreshGuard?: SingleFlightRefreshGuard;
  onSessionExpired?: (error: SessionExpiredError) => void;
  redirectToLogin?: (url: string) => void;
};

export class HttpAuthRepository implements AuthRepository {
  private readonly client: AxiosInstance;
  private readonly refreshGuard: SingleFlightRefreshGuard;
  private readonly sessionStore: SessionStore;
  private readonly onSessionExpired?: (error: SessionExpiredError) => void;
  private readonly redirectToLogin?: (url: string) => void;

  constructor(options: HttpAuthRepositoryOptions) {
    this.client = options.client ?? createAuthHttpClient();
    this.refreshGuard = options.refreshGuard ?? new SingleFlightRefreshGuard();
    this.sessionStore = options.sessionStore;
    this.onSessionExpired = options.onSessionExpired;
    this.redirectToLogin = options.redirectToLogin;
    this.installAuthInterceptors();
  }

  async login(credentials: LoginCredentials): Promise<AuthSession> {
    try {
      const body = new URLSearchParams({
        password: credentials.password,
        username: credentials.email,
      });
      const response = await this.client.post<AuthSessionDto>("/auth/login", body, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        skipAuthRefresh: true,
      } as AxiosRequestConfig);
      return toAuthSession(response.data);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async registerCandidate(input: RegisterCandidateInput): Promise<AuthSession> {
    try {
      const response = await this.client.post<AuthSessionDto>("/auth/register", input, {
        skipAuthRefresh: true,
      } as AxiosRequestConfig);
      return toAuthSession(response.data);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async logout(): Promise<void> {
    try {
      await this.client.post("/auth/logout", undefined, {
        skipAuthRefresh: true,
      } as AxiosRequestConfig);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async refresh(refreshToken: string): Promise<AuthSession> {
    // The domain contract carries a refresh token; the HTTP endpoint refreshes via secure cookie.
    void refreshToken;

    try {
      const response = await this.client.post<AuthSessionDto>("/auth/refresh", undefined, {
        skipAuthRefresh: true,
        withCredentials: true,
      } as AxiosRequestConfig);
      return toAuthSession(response.data);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async linkedInOAuthCallback(
    input: LinkedInOAuthCallbackInput,
  ): Promise<LinkedInOAuthCallbackResult> {
    try {
      const response = await this.client.post<LinkedInOAuthCallbackDto>(
        "/auth/linkedin/callback",
        input,
        { skipAuthRefresh: true } as AxiosRequestConfig,
      );
      const session = toAuthSession(response.data);
      return {
        ...session,
        isNewUser: response.data.isNewUser ?? response.data.is_new_user ?? false,
      };
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async me(): Promise<AuthUser> {
    try {
      const response = await this.client.get<AuthUser>("/users/me");
      return response.data;
    } catch (error) {
      throw toAuthError(error);
    }
  }

  private installAuthInterceptors() {
    this.client.interceptors.request.use((config) => {
      const session = this.sessionStore.getSession();
      if (!session) return config;

      const headers = AxiosHeaders.from(config.headers);
      headers.set("Authorization", `Bearer ${session.accessToken}`);
      config.headers = headers;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const config = error.config as AuthRetryConfig | undefined;
        if (!config || !this.shouldRefresh(error, config)) {
          throw error;
        }

        config._authRetry = true;

        try {
          const refreshedSession = await this.refreshGuard.refresh(async () => {
            const currentSession = this.sessionStore.getSession();
            if (!currentSession) {
              throw new SessionExpiredError("No refresh session available");
            }

            const nextSession = await this.refresh(currentSession.refreshToken);
            this.sessionStore.saveSession(nextSession);
            return nextSession.accessToken;
          });

          const headers = AxiosHeaders.from(config.headers);
          headers.set("Authorization", `Bearer ${refreshedSession}`);
          config.headers = headers;
          return this.client.request(config);
        } catch (refreshError) {
          const sessionExpiredError = toSessionExpiredError(refreshError);
          this.handleSessionExpired(sessionExpiredError);
          throw sessionExpiredError;
        }
      },
    );
  }

  private shouldRefresh(error: AxiosError, config: AuthRetryConfig) {
    return (
      error.response?.status === 401 &&
      !config._authRetry &&
      !config.skipAuthRefresh &&
      !isAuthRefreshUrl(config.url)
    );
  }

  private handleSessionExpired(error: SessionExpiredError) {
    this.sessionStore.clearSession();
    this.dispatchSessionExpired(error);
    this.redirectExpiredSession();
  }

  private dispatchSessionExpired(error: SessionExpiredError) {
    if (this.onSessionExpired) {
      this.onSessionExpired(error);
      return;
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sovrum:session-expired", { detail: error }));
    }
  }

  private redirectExpiredSession() {
    const loginUrl = "/login?reason=session_expired";
    if (this.redirectToLogin) {
      this.redirectToLogin(loginUrl);
      return;
    }

    if (typeof window !== "undefined") {
      window.location.assign(loginUrl);
    }
  }
}

export function createAuthHttpClient() {
  return axios.create({
    baseURL: env.apiBaseUrl,
    withCredentials: true,
  });
}

function isAuthRefreshUrl(url?: string) {
  return Boolean(url?.includes("/auth/refresh"));
}

function toAuthSession(dto: AuthSessionDto): AuthSession {
  const accessToken = dto.accessToken ?? dto.access_token;
  const refreshToken = dto.refreshToken ?? dto.refresh_token;

  if (!accessToken || !refreshToken || !dto.user) {
    throw new AuthError("Invalid auth response");
  }

  return {
    accessToken,
    refreshToken,
    user: dto.user,
  };
}

function toAuthError(error: unknown) {
  if (error instanceof AuthError) return error;

  if (!axios.isAxiosError(error)) {
    return error;
  }

  if (error.response?.status === 401) {
    return isAuthRefreshUrl(error.config?.url)
      ? new SessionExpiredError()
      : new UnauthorizedError();
  }

  if (error.response?.status === 409) {
    return new ConflictError();
  }

  if (error.response?.status === 422) {
    return new AuthError("Invalid auth payload");
  }

  return error;
}

function toSessionExpiredError(error: unknown) {
  if (error instanceof SessionExpiredError) return error;
  return new SessionExpiredError();
}
