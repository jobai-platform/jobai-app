import type {
  AuthRepository,
  LinkedInOAuthCallbackInput,
  LoginCredentials,
  RegisterCandidateInput,
} from "@/domain/auth/auth-repository";

export function createAuthUseCases(authRepository: AuthRepository) {
  return {
    login: (credentials: LoginCredentials) => authRepository.login(credentials),
    registerCandidate: (input: RegisterCandidateInput) =>
      authRepository.registerCandidate(input),
    getCurrentSession: () => authRepository.getCurrentSession(),
    linkedInOAuthCallback: (input: LinkedInOAuthCallbackInput) =>
      authRepository.linkedInOAuthCallback(input),
  };
}
