import type { AnalysisRepository } from "@/domain/analysis/analysis-repository";
import type {
  CandidateAnalysis,
  CandidateJobMatch,
} from "@/domain/analysis/candidate-analysis";

export class FakeAnalysisRepository implements AnalysisRepository {
  async listCandidateAnalyses(candidateId: string): Promise<CandidateAnalysis[]> {
    return [
      {
        id: "analysis-demo-1",
        candidateId,
        jobPostingId: "job-demo-1",
        status: "completed",
        qualityTier: "balanced",
        matchScore: {
          overall: 0.84,
          skillsScore: 0.88,
          experienceScore: 0.79,
          locationScore: 0.92,
          salaryScore: 0.81,
          explanation: "Souverain, précis et déjà bien aligné avec le profil.",
        },
        tokensConsumed: 482,
        createdAt: "2026-06-12T09:30:00.000Z",
        completedAt: "2026-06-12T09:31:00.000Z",
        failureReason: null,
      },
    ];
  }

  async listCandidateJobMatches(candidateId: string, topK = 3): Promise<CandidateJobMatch[]> {
    void candidateId;
    return Array.from({ length: topK }, (_, index) => ({
      id: `job-demo-${index + 1}`,
      similarityScore: 0.96 - index * 0.08,
      metadata: {
        title: index === 0 ? "Senior AI Product Manager" : "Product Manager",
        company: "Sovrum Labs",
        location: index === 0 ? "Lausanne, Switzerland" : "Remote",
      },
    }));
  }

  async indexCandidateProfile(candidateId: string): Promise<void> {
    void candidateId;
  }
}

