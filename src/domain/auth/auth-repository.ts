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

export interface AuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  registerCandidate(input: RegisterCandidateInput): Promise<AuthSession>;
  getCurrentSession(): Promise<AuthSession | null>;
}
