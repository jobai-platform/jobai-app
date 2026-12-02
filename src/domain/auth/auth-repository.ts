import type {
  AuthAvatarAsset,
  AuthSession,
  AuthUser,
} from "./auth-session";

export type LoginCredentials = {
  email: string;
  password: string;
};

export type Credentials = LoginCredentials;

export type RegisterCandidateInput = {
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username?: string;
};

export type LinkedInOAuthCallbackInput = {
  code: string;
  redirectUri: string;
  state?: string;
};

export type LinkedInOAuthCallbackResult = AuthSession & {
  isNewUser: boolean;
};

export type LinkedInOAuthAuthorization = {
  authorizationUrl: string;
  state: string;
};

export type RequestPasswordResetInput = {
  email: string;
};

export type ResetPasswordInput = {
  token: string;
  password: string;
};

export type UploadAvatarInput = {
  filename: string;
  contentType: string;
  data: Uint8Array;
};

export type UpdateUserInput = {
  username?: string | null;
  first_name?: string | null;
  last_name?: string | null;
};

export interface AuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  registerCandidate(input: RegisterCandidateInput): Promise<AuthSession>;
  requestPasswordReset(input: RequestPasswordResetInput): Promise<void>;
  resetPassword(input: ResetPasswordInput): Promise<void>;
  logout(): Promise<void>;
  refresh(refreshToken: string): Promise<AuthSession>;
  getLinkedInAuthorizationUrl(redirectUri: string): Promise<LinkedInOAuthAuthorization>;
  linkedInOAuthCallback(input: LinkedInOAuthCallbackInput): Promise<LinkedInOAuthCallbackResult>;
  me(): Promise<AuthUser>;
  getAvatar(userId: string): Promise<AuthAvatarAsset | null>;
  uploadAvatar(input: UploadAvatarInput): Promise<AuthUser>;
  updateUser(userId: string, input: UpdateUserInput): Promise<AuthUser>;
}
