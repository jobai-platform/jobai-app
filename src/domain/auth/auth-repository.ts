import type {
  AuthSession,
  LoginCredentials,
  RegisterCandidateInput,
  LinkedInOAuthCallbackInput,
  LinkedInOAuthCallbackResult
} from "./auth-session";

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
  registerCandidate(input: RegisterCandidateInput): Promise<{ user: any; session: AuthSession }>;
  logout(): Promise<void>;
  refresh(refreshToken: string): Promise<AuthSession>;
  linkedInOAuthCallback(input: LinkedInOAuthCallbackInput): Promise<LinkedInOAuthCallbackResult>;
  me(): Promise<AuthSession["user"]>;
}
