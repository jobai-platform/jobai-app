import type { AuthSession } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";

const SESSION_KEY = "sovrum.auth.session";
const OAUTH_STATE_KEY = "sovrum.auth.oauthState";
const LEGACY_OAUTH_STATE_KEY = "state";

export class BrowserSessionStore implements SessionStore {
  private memorySession: AuthSession | null = null;
  private memoryOAuthState: string | null = null;

  saveSession(session: AuthSession) {
    this.memorySession = session;
    this.storage?.setItem(SESSION_KEY, JSON.stringify(session));
  }

  clearSession() {
    this.memorySession = null;
    this.storage?.removeItem(SESSION_KEY);
  }

  getSession() {
    const rawSession = this.storage?.getItem(SESSION_KEY);
    if (!rawSession) {
      return this.memorySession;
    }

    try {
      this.memorySession = JSON.parse(rawSession) as AuthSession;
      return this.memorySession;
    } catch {
      this.clearSession();
      return null;
    }
  }

  saveOAuthState(state: string) {
    this.memoryOAuthState = state;
    this.storage?.setItem(OAUTH_STATE_KEY, state);
  }

  getOAuthState() {
    return (
      this.storage?.getItem(OAUTH_STATE_KEY) ??
      this.storage?.getItem(LEGACY_OAUTH_STATE_KEY) ??
      this.memoryOAuthState
    );
  }

  clearOAuthState() {
    this.memoryOAuthState = null;
    this.storage?.removeItem(OAUTH_STATE_KEY);
    this.storage?.removeItem(LEGACY_OAUTH_STATE_KEY);
  }

  private get storage() {
    if (typeof window === "undefined") {
      return null;
    }

    return window.sessionStorage;
  }
}
