import type { AuthSession } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";
import { SESSION_MARKER_COOKIE, SESSION_MARKER_VALUE } from "@/shared/auth/session-marker";

const SESSION_KEY = "sovrum.auth.session";
const OAUTH_STATE_KEY = "sovrum.auth.oauthState";
const LEGACY_OAUTH_STATE_KEY = "state";

type StoredSession = Omit<AuthSession, "accessToken">;

let memoryAccessToken: string | null = null;
let memorySession: AuthSession | null = null;
let memoryOAuthState: string | null = null;

export class BrowserSessionStore implements SessionStore {
  getAccessToken() {
    return memoryAccessToken;
  }

  setAccessToken(token: string) {
    memoryAccessToken = token;
  }

  clear() {
    this.clearSession();
    this.clearOAuthState();
  }

  saveSession(session: AuthSession) {
    memoryAccessToken = session.accessToken;
    memorySession = session;
    this.storage?.setItem(SESSION_KEY, JSON.stringify(toStoredSession(session)));
    this.setSessionMarker();
  }

  clearSession() {
    memoryAccessToken = null;
    memorySession = null;
    this.storage?.removeItem(SESSION_KEY);
    this.clearSessionMarker();
  }

  getSession() {
    const rawSession = this.storage?.getItem(SESSION_KEY);
    if (!rawSession) {
      return memorySession;
    }

    try {
      const storedSession = JSON.parse(rawSession) as StoredSession | AuthSession;
      if ("accessToken" in storedSession) {
        this.storage?.setItem(SESSION_KEY, JSON.stringify(toStoredSession(storedSession)));
      }

      memorySession = {
        ...storedSession,
        accessToken: memoryAccessToken ?? "",
      };
      return memorySession;
    } catch {
      this.clearSession();
      return null;
    }
  }

  saveOAuthState(state: string) {
    memoryOAuthState = state;
    this.storage?.setItem(OAUTH_STATE_KEY, state);
  }

  getOAuthState() {
    return (
      this.storage?.getItem(OAUTH_STATE_KEY) ??
      this.storage?.getItem(LEGACY_OAUTH_STATE_KEY) ??
      memoryOAuthState
    );
  }

  clearOAuthState() {
    memoryOAuthState = null;
    this.storage?.removeItem(OAUTH_STATE_KEY);
    this.storage?.removeItem(LEGACY_OAUTH_STATE_KEY);
  }

  private get storage() {
    if (typeof window === "undefined") {
      return null;
    }

    return window.sessionStorage;
  }

  private setSessionMarker() {
    if (typeof document === "undefined") {
      return;
    }

    document.cookie = `${SESSION_MARKER_COOKIE}=${SESSION_MARKER_VALUE}; path=/; SameSite=Lax`;
  }

  private clearSessionMarker() {
    if (typeof document === "undefined") {
      return;
    }

    document.cookie = `${SESSION_MARKER_COOKIE}=; path=/; Max-Age=0; SameSite=Lax`;
  }
}

function toStoredSession(session: AuthSession): StoredSession {
  const { accessToken, ...storedSession } = session;
  void accessToken;
  return storedSession;
}
