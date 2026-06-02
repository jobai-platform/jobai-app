import type { AuthSession } from "./auth-session";

export interface SessionStore {
  saveSession(session: AuthSession): void;
  clearSession(): void;
  getSession(): AuthSession | null;
  saveOAuthState(state: string): void;
  getOAuthState(): string | null;
  clearOAuthState(): void;
}
