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
  ForbiddenError,
  InvalidTokenError,
  SessionExpiredError,
  UnauthorizedError,
} from "@/domain/auth/auth-errors";
import type {
  AuthRepository,
  LinkedInOAuthAuthorization,
  LinkedInOAuthCallbackInput,
  LinkedInOAuthCallbackResult,
  LoginCredentials,
  RegisterCandidateInput,
  RequestPasswordResetInput,
  ResetPasswordInput,
  UploadAvatarInput,
  UpdateUserInput,
} from "@/domain/auth/auth-repository";
import type { AuthAvatarAsset, AuthSession, AuthUser } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";
import { env } from "@/shared/config/env";

const COOKIE_REFRESH_TOKEN = "__cookie_refresh_token__";

type TokenPairDto = {
  accessToken?: string;
  access_token?: string;
  tokenType?: string;
  token_type?: string;
  refreshToken?: string;
  refresh_token?: string;
};

type AuthResponseDto = TokenPairDto & {
  tokens?: TokenPairDto;
};

type RegisterDto = AuthResponseDto & {
  user: AuthUser;
};

type LinkedInOAuthCallbackDto = AuthResponseDto & {
  isNewUser?: boolean;
  is_new_user?: boolean;
};

type LinkedInAuthUrlDto = {
  authorization_url: string;
  state: string;
};

type AvatarUploadResponseDto = {
  key: string;
  url: string;
  size: number;
  content_type: string;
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
      const response = await this.client.post<AuthResponseDto>("/auth/token", body, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        skipAuthRefresh: true,
      } as AxiosRequestConfig);
      return this.createSessionFromAccessToken(response.data);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async registerCandidate(input: RegisterCandidateInput): Promise<AuthSession> {
    try {
      const response = await this.client.post<RegisterDto>("/auth/register", toRegisterRequest(input), {
        skipAuthRefresh: true,
      } as AxiosRequestConfig);
      return toAuthSessionFromRegister(response.data);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async requestPasswordReset(input: RequestPasswordResetInput): Promise<void> {
    try {
      await this.client.post("/auth/password/forgot", input, {
        skipAuthRefresh: true,
      } as AxiosRequestConfig);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    try {
      await this.client.post("/auth/password/reset", toResetPasswordRequest(input), {
        skipAuthRefresh: true,
      } as AxiosRequestConfig);
    } catch (error) {
      throw toPasswordResetError(error);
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
      const response = await this.client.post<AuthResponseDto>("/auth/refresh", undefined, {
        skipAuthRefresh: true,
        withCredentials: true,
      } as AxiosRequestConfig);
      const accessToken = getAccessToken(response.data);
      const currentSession = this.sessionStore.getSession();
      const user = currentSession?.user ?? await this.fetchUserWithAccessToken(accessToken);
      return toAuthSessionFromToken(accessToken, user);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async getLinkedInAuthorizationUrl(redirectUri: string): Promise<LinkedInOAuthAuthorization> {
    try {
      const response = await this.client.get<LinkedInAuthUrlDto>("/auth/linkedin", {
        params: { redirect_uri: redirectUri },
        skipAuthRefresh: true,
      } as AxiosRequestConfig);

      return {
        authorizationUrl: response.data.authorization_url,
        state: response.data.state,
      };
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
        toLinkedInCallbackRequest(input),
        { skipAuthRefresh: true } as AxiosRequestConfig,
      );
      const session = await this.createSessionFromAccessToken(response.data);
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

  async getAvatar(userId: string): Promise<AuthAvatarAsset | null> {
    try {
      const response = await this.client.get<ArrayBuffer>(`/users/${userId}/avatar`, {
        responseType: "arraybuffer",
      });
      return {
        contentType: String(response.headers["content-type"] ?? "image/*"),
        data: new Uint8Array(response.data),
      };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }

      if (axios.isAxiosError(error) && error.response?.status === 403) {
        throw new ForbiddenError("Vous n’avez pas accès à cet avatar.");
      }

      if (axios.isAxiosError(error) && error.response?.status === 401) {
        throw new SessionExpiredError();
      }

      throw toAuthError(error);
    }
  }

  async uploadAvatar(input: UploadAvatarInput): Promise<AuthUser> {
    try {
      const body = new FormData();
      const chunk = input.data.buffer.slice(
        input.data.byteOffset,
        input.data.byteOffset + input.data.byteLength,
      ) as ArrayBuffer;
      body.append("file", new Blob([chunk], { type: input.contentType }), input.filename);
      await this.client.post<AvatarUploadResponseDto>("/users/me/avatar", body);

      // Refresh the canonical user after the upload so avatar_url is persisted in the session.
      const response = await this.client.get<AuthUser>("/users/me");
      return response.data;
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async updateUser(userId: string, input: UpdateUserInput): Promise<AuthUser> {
    void userId;
    try {
      const response = await this.client.patch<AuthUser>("/users/me", input);
      return response.data;
    } catch (error) {
      throw toAuthError(error);
    }
  }

  private async createSessionFromAccessToken(dto: AuthResponseDto): Promise<AuthSession> {
    const accessToken = getAccessToken(dto);
    const user = await this.fetchUserWithAccessToken(accessToken);
    return toAuthSessionFromToken(accessToken, user);
  }

  private async fetchUserWithAccessToken(accessToken: string): Promise<AuthUser> {
    const response = await this.client.get<AuthUser>("/users/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      skipAuthRefresh: true,
    } as AxiosRequestConfig);
    return response.data;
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

function toRegisterRequest(input: RegisterCandidateInput) {
  return {
    email: input.email,
    first_name: input.first_name,
    last_name: input.last_name,
    password: input.password,
    username: input.username,
  };
}

function toResetPasswordRequest(input: ResetPasswordInput) {
  return {
    token: input.token,
    new_password: input.password,
  };
}

function toLinkedInCallbackRequest(input: LinkedInOAuthCallbackInput) {
  return {
    code: input.code,
    redirect_uri: input.redirectUri,
    state: input.state,
  };
}

function toAuthSessionFromRegister(dto: RegisterDto): AuthSession {
  return toAuthSessionFromToken(getAccessToken(dto), dto.user);
}

function toAuthSessionFromToken(accessToken: string, user: AuthUser): AuthSession {
  if (!accessToken || !user) {
    throw new AuthError("Invalid auth response");
  }

  return {
    accessToken,
    refreshToken: COOKIE_REFRESH_TOKEN,
    user,
  };
}

function getAccessToken(dto: AuthResponseDto): string {
  const tokenPair = dto.tokens ?? dto;
  const accessToken = tokenPair.accessToken ?? tokenPair.access_token;
  if (!accessToken) {
    throw new AuthError("Invalid auth response");
  }
  return accessToken;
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

  if (error.response?.status === 403) {
    return new ForbiddenError();
  }

  if (error.response?.status === 409) {
    const response = error.response.data as
      | { code?: string; reason?: string; detail?: { code?: string; reason?: string } }
      | undefined;
    const code = response?.code ?? response?.reason ?? response?.detail?.code ?? response?.detail?.reason;
    return new ConflictError(
      code === "email_already_used" ? "Cette adresse email est déjà utilisée." : undefined,
      code,
    );
  }

  if (error.response?.status === 422) {
    return new AuthError("Invalid auth payload");
  }

  return error;
}

function toPasswordResetError(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.status === 400) {
    return new InvalidTokenError();
  }

  return toAuthError(error);
}

function toSessionExpiredError(error: unknown) {
  if (error instanceof SessionExpiredError) return error;
  return new SessionExpiredError();
}
