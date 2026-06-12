import { AnalysisNotReadyError } from "@/domain/analysis/analysis-errors";
import type { AnalysisRepository } from "@/domain/analysis/analysis-repository";
import type {
  CandidateAnalysis,
  CandidateJobMatch,
} from "@/domain/analysis/candidate-analysis";

export type CandidateAnalysisSummary = {
  latestAnalysis: CandidateAnalysis | null;
  analyses: CandidateAnalysis[];
  jobMatches: CandidateJobMatch[];
  isIndexed: boolean;
};

export function createAnalysisUseCases(analysisRepository: AnalysisRepository) {
  return {
    getCandidateAnalysisSummary: async (candidateId: string): Promise<CandidateAnalysisSummary> => {
      const analyses = await analysisRepository.listCandidateAnalyses(candidateId);
      const latestAnalysis = analyses
        .slice()
        .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())[0] ?? null;

      try {
        const jobMatches = await analysisRepository.listCandidateJobMatches(candidateId, 3);
        return {
          analyses,
          isIndexed: true,
          jobMatches,
          latestAnalysis,
        };
      } catch (error) {
        if (error instanceof AnalysisNotReadyError) {
          return {
            analyses,
            isIndexed: false,
            jobMatches: [],
            latestAnalysis,
          };
        }

        throw error;
      }
    },
    indexCandidateProfile: async (candidateId: string): Promise<void> => {
      await analysisRepository.indexCandidateProfile(candidateId);
    },
  };
}

