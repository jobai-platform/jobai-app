import type { AuthSession } from "./auth-session";

export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterCandidateInput = {
  email: string;
  name: string;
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
  getCurrentSession(): Promise<AuthSession | null>;
  linkedInOAuthCallback(
    input: LinkedInOAuthCallbackInput,
  ): Promise<LinkedInOAuthCallbackResult>;
}
