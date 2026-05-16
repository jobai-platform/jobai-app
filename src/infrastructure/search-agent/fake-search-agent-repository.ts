import type { SearchAgentRepository } from "@/domain/search-agent/search-agent-repository";
import type { SearchAgentSummary } from "@/domain/search-agent/search-agent";

export class FakeSearchAgentRepository implements SearchAgentRepository {
  async getActiveSearchAgent(candidateId: string): Promise<SearchAgentSummary> {
    return {
      id: `search-agent-${candidateId}`,
      status: "draft",
      targetRole: "AI Product Lead",
      location: "Switzerland remote-first",
      qualityThreshold: 82,
      userApprovalRequired: true,
    };
  }
}
