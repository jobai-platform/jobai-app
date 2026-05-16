import type { SearchAgentRepository } from "@/domain/search-agent/search-agent-repository";

export function createSearchAgentUseCases(repository: SearchAgentRepository) {
  return {
    getActiveSearchAgent: (candidateId: string) =>
      repository.getActiveSearchAgent(candidateId),
  };
}
