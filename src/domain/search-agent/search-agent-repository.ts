import type { SearchAgentSummary } from "./search-agent";

export interface SearchAgentRepository {
  getActiveSearchAgent(candidateId: string): Promise<SearchAgentSummary>;
}
