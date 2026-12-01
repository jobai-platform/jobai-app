import { createAnalysisUseCases } from "@/application/analysis/analysis-use-cases";
import { createAuthUseCases } from "@/application/auth/auth-use-cases";
import { createBillingUseCases } from "@/application/billing/billing-use-cases";
import { createProfileUseCases } from "@/application/profile/profile-use-cases";
import { createSearchAgentUseCases } from "@/application/search-agent/search-agent-use-cases";
import { BrowserSessionStore } from "@/infrastructure/auth/browser-session-store";
import { FakeAuthRepository } from "@/infrastructure/auth/fake-auth-repository";
import { HttpAuthRepository } from "@/infrastructure/auth/http-auth-repository";
import { createBrowserAuthSyncPublisher } from "@/infrastructure/auth/multi-tab-auth-sync";
import { FakeAnalysisRepository } from "@/infrastructure/analysis/fake-analysis-repository";
import { HttpAnalysisRepository } from "@/infrastructure/analysis/http-analysis-repository";
import { HttpBillingRepository } from "@/infrastructure/billing/http-billing-repository";
import { FakeBillingRepository } from "@/infrastructure/billing/fake-billing-repository";
import { FakeProfileRepository } from "@/infrastructure/profile/fake-profile-repository";
import { HttpProfileRepository } from "@/infrastructure/profile/http-profile-repository";
import { FakeSearchAgentRepository } from "@/infrastructure/search-agent/fake-search-agent-repository";
import { env } from "@/shared/config/env";

export type ApplicationServices = ReturnType<typeof createApplicationServices>;

export function createApplicationServices() {
  const sessionStore = new BrowserSessionStore();
  const forceFakeAuth =
    process.env.PLAYWRIGHT_FAKE_AUTH === "1" || process.env.NEXT_PUBLIC_E2E_FAKE_AUTH === "1";
  const useHttpRepositories = !forceFakeAuth && Boolean(env.apiBaseUrl && env.authRepository !== "fake");
  const useHttpProfileRepository = !forceFakeAuth && Boolean(env.apiBaseUrl);
  const authRepository = useHttpRepositories
    ? new HttpAuthRepository({ sessionStore })
    : new FakeAuthRepository();
  const profileRepository = useHttpProfileRepository
    ? new HttpProfileRepository({
        sessionStore,
        refreshSession: async () => {
          const session = sessionStore.getSession();
          if (!session) {
            throw new Error("No session available");
          }

          const refreshedSession = await authRepository.refresh(session.refreshToken);
          sessionStore.saveSession(refreshedSession);
          return refreshedSession.accessToken;
        },
      })
    : new FakeProfileRepository();
  const analysisRepository = useHttpRepositories
    ? new HttpAnalysisRepository({
        sessionStore,
        refreshSession: async () => {
          const session = sessionStore.getSession();
          if (!session) {
            throw new Error("No session available");
          }

          const refreshedSession = await authRepository.refresh(session.refreshToken);
          sessionStore.saveSession(refreshedSession);
          return refreshedSession.accessToken;
        },
      })
    : new FakeAnalysisRepository();
  const billingRepository = useHttpRepositories
    ? new HttpBillingRepository({
        sessionStore,
        refreshSession: async () => {
          const session = sessionStore.getSession();
          if (!session) throw new Error("No session available");
          const refreshedSession = await authRepository.refresh(session.refreshToken);
          sessionStore.saveSession(refreshedSession);
          return refreshedSession.accessToken;
        },
      })
    : new FakeBillingRepository();

  return {
    auth: createAuthUseCases(
      authRepository,
      sessionStore,
      createBrowserAuthSyncPublisher(),
    ),
    profile: createProfileUseCases(profileRepository),
    billing: createBillingUseCases(billingRepository),
    analysis: createAnalysisUseCases(analysisRepository),
    searchAgent: createSearchAgentUseCases(new FakeSearchAgentRepository()),
  };
}
