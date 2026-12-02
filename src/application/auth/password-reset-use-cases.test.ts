import { beforeEach, describe, expect, it, vi } from "vitest";
import { InvalidTokenError } from "@/domain/auth/auth-errors";
import type {
  AuthRepository,
  LinkedInOAuthCallbackInput,
  LoginCredentials,
  RegisterCandidateInput,
  RequestPasswordResetInput,
  ResetPasswordInput,
  UploadAvatarInput,
  UpdateUserInput,
} from "@/domain/auth/auth-repository";
import type { AuthSession } from "@/domain/auth/auth-session";
import {
  RequestPasswordResetUseCase,
  ResetPasswordUseCase,
} from "./password-reset-use-cases";

class FakeAuthRepository implements AuthRepository {
  login = vi.fn<(credentials: LoginCredentials) => Promise<AuthSession>>();
  registerCandidate = vi.fn<(input: RegisterCandidateInput) => Promise<AuthSession>>();
  requestPasswordReset = vi.fn<(input: RequestPasswordResetInput) => Promise<void>>();
  resetPassword = vi.fn<(input: ResetPasswordInput) => Promise<void>>();
  logout = vi.fn<() => Promise<void>>();
  refresh = vi.fn<(refreshToken: string) => Promise<AuthSession>>();
  getLinkedInAuthorizationUrl = vi.fn<
    (redirectUri: string) => Promise<{ authorizationUrl: string; state: string }>
  >();
  linkedInOAuthCallback = vi.fn<
    (input: LinkedInOAuthCallbackInput) => Promise<AuthSession & { isNewUser: boolean }>
  >();
  me = vi.fn<() => Promise<AuthSession["user"]>>();
  getAvatar = vi.fn<(userId: string) => Promise<null>>();
  uploadAvatar = vi.fn<(input: UploadAvatarInput) => Promise<AuthSession["user"]>>();
  updateUser = vi.fn<(userId: string, input: UpdateUserInput) => Promise<AuthSession["user"]>>();
}

describe("RequestPasswordResetUseCase", () => {
  let repository: FakeAuthRepository;
  let useCase: RequestPasswordResetUseCase;

  beforeEach(() => {
    repository = new FakeAuthRepository();
    useCase = new RequestPasswordResetUseCase(repository);
  });

  it("delegates a valid email to the auth repository", async () => {
    repository.requestPasswordReset.mockResolvedValue();

    await useCase.execute({ email: "candidate@sovrum.ch" });

    expect(repository.requestPasswordReset).toHaveBeenCalledWith({
      email: "candidate@sovrum.ch",
    });
  });

  it("rejects an invalid email before calling the repository", async () => {
    await expect(useCase.execute({ email: "invalid" })).rejects.toThrow();

    expect(repository.requestPasswordReset).not.toHaveBeenCalled();
  });

  it("returns success when reset delivery fails", async () => {
    repository.requestPasswordReset.mockRejectedValue(new Error("mail unavailable"));

    await expect(
      useCase.execute({ email: "candidate@sovrum.ch" }),
    ).resolves.toBeUndefined();
  });
});

describe("ResetPasswordUseCase", () => {
  let repository: FakeAuthRepository;
  let useCase: ResetPasswordUseCase;

  beforeEach(() => {
    repository = new FakeAuthRepository();
    useCase = new ResetPasswordUseCase(repository);
  });

  it("delegates a valid token and D4-compliant password", async () => {
    repository.resetPassword.mockResolvedValue();

    await useCase.execute({
      password: "SecurePass123!",
      token: "reset-token",
    });

    expect(repository.resetPassword).toHaveBeenCalledWith({
      password: "SecurePass123!",
      token: "reset-token",
    });
  });

  it("rejects a missing token before calling the repository", async () => {
    await expect(
      useCase.execute({ password: "SecurePass123!", token: "" }),
    ).rejects.toThrow();

    expect(repository.resetPassword).not.toHaveBeenCalled();
  });

  it.each([
    "Short1!",
    "securepassword1!",
    "SecurePassword!",
    "SecurePassword1",
  ])("rejects a password that does not satisfy D4: %s", async (password) => {
    await expect(
      useCase.execute({ password, token: "reset-token" }),
    ).rejects.toThrow();

    expect(repository.resetPassword).not.toHaveBeenCalled();
  });

  it("preserves an invalid or expired token error", async () => {
    repository.resetPassword.mockRejectedValue(new InvalidTokenError());

    await expect(
      useCase.execute({
        password: "SecurePass123!",
        token: "expired-token",
      }),
    ).rejects.toThrow(InvalidTokenError);
  });
});
