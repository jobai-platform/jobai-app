import type {
  AuthSession,
  AuthUser,
} from "./auth-session";

export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterCandidateInput = {
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  password: string;
};

export type LinkedInOAuthCallbackInput = {
  code: string;
  redirectUri: string;
};

export type LinkedInOAuthCallbackResult = AuthSession & {
  isNewUser: boolean;
};

export interface AuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  registerCandidate(input: RegisterCandidateInput): Promise<AuthSession>;
  logout(): Promise<void>;
  refresh(refreshToken: string): Promise<AuthSession>;
  linkedInOAuthCallback(input: LinkedInOAuthCallbackInput): Promise<LinkedInOAuthCallbackResult>;
  me(): Promise<AuthUser>;
}
