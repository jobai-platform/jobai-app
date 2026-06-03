import { createAuthUseCases } from "@/application/auth/auth-use-cases";
import { createProfileUseCases } from "@/application/profile/profile-use-cases";
import { createSearchAgentUseCases } from "@/application/search-agent/search-agent-use-cases";
import { BrowserSessionStore } from "@/infrastructure/auth/browser-session-store";
import { FakeAuthRepository } from "@/infrastructure/auth/fake-auth-repository";
import { createBrowserAuthSyncPublisher } from "@/infrastructure/auth/multi-tab-auth-sync";
import { FakeProfileRepository } from "@/infrastructure/profile/fake-profile-repository";
import { FakeSearchAgentRepository } from "@/infrastructure/search-agent/fake-search-agent-repository";

export function createApplicationServices() {
  const sessionStore = new BrowserSessionStore();
  return {
    auth: createAuthUseCases(
      new FakeAuthRepository(),
      sessionStore,
      createBrowserAuthSyncPublisher(),
    ),
    profile: createProfileUseCases(new FakeProfileRepository()),
    searchAgent: createSearchAgentUseCases(new FakeSearchAgentRepository()),
  };
}
