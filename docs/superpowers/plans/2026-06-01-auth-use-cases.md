# Auth Use Cases Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement 6 secure, testable authentication use cases (login, register, logout, refresh, boot, LinkedIn OAuth) following Clean Architecture.

**Architecture:** Use cases orchestrate interactions between `AuthRepository` (backend gateway) and `SessionStore` (local state gateway). All logic is tested via TDD using fakes.

**Tech Stack:** TypeScript, Vitest, Zod.

---

## Domain Foundation

### Task 1: Define Domain Errors
**Files:**
- Create: `src/domain/auth/auth-errors.ts`

- [ ] **Step 1: Create error classes**
```typescript
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export class UnauthorizedError extends AuthError {
  constructor(message = "Invalid credentials") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ConflictError extends AuthError {
  constructor(message = "Account already exists") {
    super(message);
    this.name = "ConflictError";
  }
}

export class SessionExpiredError extends AuthError {
  constructor(message = "Session expired, please login again") {
    super(message);
    this.name = "SessionExpiredError";
  }
}

export class CsrfError extends AuthError {
  constructor(message = "Invalid state parameter") {
    super(message);
    this.name = "CsrfError";
  }
}
```
- [ ] **Step 2: Commit**
`rtk git add src/domain/auth/auth-errors.ts && rtk git commit -m "feat: add auth domain errors"`

### Task 2: Refine Entities & Interfaces
**Files:**
- Modify: `src/domain/auth/auth-session.ts`
- Modify: `src/domain/auth/auth-repository.ts`
- Create: `src/domain/auth/session-store.ts`

- [ ] **Step 1: Update `AuthSession` in `src/domain/auth/auth-session.ts`**
Add `refreshToken` to `AuthSession`.
```typescript
export type UserRole = "candidate" | "admin";

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
};
```

- [ ] **Step 2: Update `AuthRepository` in `src/domain/auth/auth-repository.ts`**
```typescript
import type { AuthSession, LoginCredentials, RegisterCandidateInput, LinkedInOAuthCallbackInput, LinkedInOAuthCallbackResult } from "./auth-session";

export interface AuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  registerCandidate(input: RegisterCandidateInput): Promise<{ user: any; session: AuthSession }>;
  logout(): Promise<void>;
  refresh(refreshToken: string): Promise<AuthSession>;
  linkedInOAuthCallback(input: LinkedInOAuthCallbackInput): Promise<LinkedInOAuthCallbackResult>;
  me(): Promise<AuthSession["user"]>;
}
```

- [ ] **Step 3: Create `SessionStore` in `src/domain/auth/session-store.ts`**
```typescript
import type { AuthSession } from "./auth-session";

export interface SessionStore {
  saveSession(session: AuthSession): void;
  clearSession(): void;
  getSession(): AuthSession | null;
  saveOAuthState(state: string): void;
  getOAuthState(): string | null;
}
```
- [ ] **Step 4: Commit**
`rtk git add src/domain/auth/auth-session.ts src/domain/auth/auth-repository.ts src/domain/auth/session-store.ts && rtk git commit -m "feat: refine auth entities and add SessionStore"`

---

## Use Case Implementation (TDD)

### Task 3: Test Setup (Fakes)
**Files:**
- Modify: `src/application/auth/auth-use-cases.test.ts`

- [ ] **Step 1: Implement `FakeAuthRepository` and `FakeSessionStore`**
Add a robust fake implementation at the top of the test file to ensure zero HTTP calls.
```typescript
class FakeAuthRepository implements AuthRepository {
  async login() { throw new Error("Not implemented"); }
  async registerCandidate() { throw new Error("Not implemented"); }
  async logout() { return Promise.resolve(); }
  async refresh() { throw new Error("Not implemented"); }
  async linkedInOAuthCallback() { throw new Error("Not implemented"); }
  async me() { throw new Error("Not implemented"); }
}

class FakeSessionStore implements SessionStore {
  private store: Record<string, any> = {};
  saveSession(s: any) { this.store.session = s; }
  clearSession() { delete this.store.session; }
  getSession() { return this.store.session || null; }
  saveOAuthState(s: string) { this.store.state = s; }
  getOAuthState() { return this.store.state || null; }
}
```
- [ ] **Step 2: Commit**
`rtk git add src/application/auth/auth-use-cases.test.ts && rtk git commit -m "test: add auth fakes"`

### Task 4: loginUseCase
**Files:**
- Modify: `src/application/auth/auth-use-cases.ts`
- Modify: `src/application/auth/auth-use-cases.test.ts`

- [ ] **Step 1: Write failing tests (6 cases: nominal, 401, Zod fail)**
```typescript
it("login: success", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  repo.login = vi.fn().mockResolvedValue(mockSession);
  const { login } = createAuthUseCases(repo, store);
  const result = await login({ email: "ok@jobai.ch", password: "password" });
  expect(result).toEqual(mockSession);
  expect(store.getSession()).toEqual(mockSession);
});

it("login: 401 Unauthorized", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  repo.login = vi.fn().mockRejectedValue(new UnauthorizedError());
  const { login } = createAuthUseCases(repo, store);
  await expect(login({ email: "wrong@jobai.ch", password: "bad" })).rejects.toThrow(UnauthorizedError);
});

it("login: Zod validation fail", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  const { login } = createAuthUseCases(repo, store);
  await expect(login({ email: "invalid", password: "" })).rejects.toThrow(); 
  expect(repo.login).not.toHaveBeenCalled();
});
```
- [ ] **Step 2: Implement `login` with Zod validation**
```typescript
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// inside createAuthUseCases:
login: async (credentials) => {
  loginSchema.parse(credentials);
  const session = await authRepository.login(credentials);
  sessionStore.saveSession(session);
  return session;
}
```
- [ ] **Step 3: Verify and Commit**
`rtk pnpm test src/application/auth/auth-use-cases.test.ts`
`rtk git add . && rtk git commit -m "feat: implement loginUseCase with TDD"`

### Task 5: registerUseCase
**Files:**
- Modify: `src/application/auth/auth-use-cases.ts`
- Modify: `src/application/auth/auth-use-cases.test.ts`

- [ ] **Step 1: Write failing tests (nominal, 409 Conflict)**
```typescript
it("register: success", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  const mockRes = { user: { id: '1' }, session: mockSession };
  repo.registerCandidate = vi.fn().mockResolvedValue(mockRes);
  const { registerCandidate } = createAuthUseCases(repo, store);
  const result = await registerCandidate({ email: "new@jobai.ch", name: "New", password: "password" });
  expect(result).toEqual(mockRes);
  expect(store.getSession()).toEqual(mockSession);
});

it("register: 409 Conflict", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  repo.registerCandidate = vi.fn().mockRejectedValue(new ConflictError());
  const { registerCandidate } = createAuthUseCases(repo, store);
  await expect(registerCandidate({ email: "exists@jobai.ch", name: "E", password: "p" })).rejects.toThrow(ConflictError);
});
```
- [ ] **Step 2: Implement `registerCandidate`**
```typescript
registerCandidate: async (input) => {
  const result = await authRepository.registerCandidate(input);
  sessionStore.saveSession(result.session);
  return result;
}
```
- [ ] **Step 3: Verify and Commit**
`rtk pnpm test src/application/auth/auth-use-cases.test.ts`
`rtk git add . && rtk git commit -m "feat: implement registerUseCase with TDD"`

### Task 6: logoutUseCase
**Files:**
- Modify: `src/application/auth/auth-use-cases.ts`
- Modify: `src/application/auth/auth-use-cases.test.ts`

- [ ] **Step 1: Write failing tests (purge store even if backend fails)**
```typescript
it("logout: purges store regardless of backend result", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  store.saveSession(mockSession);
  repo.logout = vi.fn().mockRejectedValue(new Error("Backend Down"));
  const { logout } = createAuthUseCases(repo, store);
  await logout();
  expect(store.getSession()).toBeNull();
});
```
- [ ] **Step 2: Implement `logout`**
```typescript
logout: async () => {
  try {
    await authRepository.logout();
  } catch (e) {
    // Ignore backend errors on logout
  } finally {
    sessionStore.clearSession();
  }
}
```
- [ ] **Step 3: Verify and Commit**
`rtk git add . && rtk git commit -m "feat: implement logoutUseCase with TDD"`

### Task 7: refreshSessionUseCase
**Files:**
- Modify: `src/application/auth/auth-use-cases.ts`
- Modify: `src/application/auth/auth-use-cases.test.ts`

- [ ] **Step 1: Write failing tests (success, 401 SessionExpired)**
```typescript
it("refresh: success", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  store.saveSession(mockSession);
  repo.refresh = vi.fn().mockResolvedValue(newSession);
  const { refreshSession } = createAuthUseCases(repo, store);
  const result = await refreshSession();
  expect(result).toEqual(newSession);
  expect(store.getSession()).toEqual(newSession);
});

it("refresh: 401 SessionExpired", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  store.saveSession(mockSession);
  repo.refresh = vi.fn().mockRejectedValue(new SessionExpiredError());
  const { refreshSession } = createAuthUseCases(repo, store);
  await expect(refreshSession()).rejects.toThrow(SessionExpiredError);
});
```
- [ ] **Step 2: Implement `refreshSession`**
```typescript
refreshSession: async () => {
  const session = sessionStore.getSession();
  if (!session) throw new UnauthorizedError("No session found");
  const newSession = await authRepository.refresh(session.refreshToken);
  sessionStore.saveSession(newSession);
  return newSession;
}
```
- [ ] **Step 3: Verify and Commit**
`rtk git add . && rtk git commit -m "feat: implement refreshSessionUseCase with TDD"`

### Task 8: bootSessionUseCase
**Files:**
- Modify: `src/application/auth/auth-use-cases.ts`
- Modify: `src/application/auth/auth-use-cases.test.ts`

- [ ] **Step 1: Write failing tests (absent, refresh OK, refresh fail)**
```typescript
it("boot: returns null if no session", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  const { bootSession } = createAuthUseCases(repo, store);
  const result = await bootSession();
  expect(result).toBeNull();
});

it("boot: hydrates via refresh and me if OK", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  store.saveSession(mockSession);
  repo.refresh = vi.fn().mockResolvedValue(newSession);
  repo.me = vi.fn().mockResolvedValue(mockUser);
  const { bootSession } = createAuthUseCases(repo, store);
  const result = await bootSession();
  expect(result).toEqual(mockUser);
  expect(store.getSession()).toEqual(newSession);
});

it("boot: cleans state if refresh fails", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  store.saveSession(mockSession);
  repo.refresh = vi.fn().mockRejectedValue(new SessionExpiredError());
  const { bootSession } = createAuthUseCases(repo, store);
  const result = await bootSession();
  expect(result).toBeNull();
  expect(store.getSession()).toBeNull();
});
```
- [ ] **Step 2: Implement `bootSession`**
```typescript
bootSession: async () => {
  const session = sessionStore.getSession();
  if (!session) return null;

  try {
    const newSession = await authRepository.refresh(session.refreshToken);
    sessionStore.saveSession(newSession);
    return await authRepository.me();
  } catch (e) {
    sessionStore.clearSession();
    return null;
  }
}
```
- [ ] **Step 3: Verify and Commit**
`rtk git add . && rtk git commit -m "feat: implement bootSessionUseCase with TDD"`

### Task 9: linkedInOAuthUseCase
**Files:**
- Modify: `src/application/auth/auth-use-cases.ts`
- Modify: `src/application/auth/auth-use-cases.test.ts`

- [ ] **Step 1: Write failing tests (CSRF match, CSRF mismatch)**
```typescript
it("linkedIn: success on state match", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  store.saveOAuthState("valid-state");
  repo.linkedInOAuthCallback = vi.fn().mockResolvedValue({ session: mockSession, isNewUser: true });
  const { linkedInOAuth } = createAuthUseCases(repo, store);
  const result = await linkedInOAuth({ code: "c", redirectUri: "r", state: "valid-state" });
  expect(result).toEqual({ session: mockSession, isNewUser: true });
  expect(store.getSession()).toEqual(mockSession);
});

it("linkedIn: throws CsrfError on state mismatch", async () => {
  const repo = new FakeAuthRepository();
  const store = new FakeSessionStore();
  store.saveOAuthState("expected");
  const { linkedInOAuth } = createAuthUseCases(repo, store);
  await expect(linkedInOAuth({ code: "c", redirectUri: "r", state: "wrong" })).rejects.toThrow(CsrfError);
});
```
- [ ] **Step 2: Implement `linkedInOAuth`**
```typescript
linkedInOAuth: async (input) => {
  const savedState = sessionStore.getOAuthState();
  if (!savedState || savedState !== input.state) {
    throw new CsrfError();
  }
  const result = await authRepository.linkedInOAuthCallback({
    code: input.code,
    redirectUri: input.redirectUri
  });
  sessionStore.saveSession(result.session);
  return result;
}
```
- [ ] **Step 3: Verify and Commit**
`rtk git add . && rtk git commit -m "feat: implement linkedInOAuthUseCase with TDD"`

---

## Final Verification
- [ ] Run all auth tests: `rtk pnpm test src/application/auth/auth-use-cases.test.ts`
- [ ] Check for any remaining `any` types in the domain/application layer.
- [ ] Verify that no `axios` or `fetch` calls exist in `src/application/auth`.
