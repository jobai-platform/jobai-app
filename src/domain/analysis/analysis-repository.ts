import type {
  CandidateAnalysis,
  CandidateJobMatch,
} from "./candidate-analysis";

export interface AnalysisRepository {
  listCandidateAnalyses(candidateId: string): Promise<CandidateAnalysis[]>;
  listCandidateJobMatches(candidateId: string, topK?: number): Promise<CandidateJobMatch[]>;
  indexCandidateProfile(candidateId: string): Promise<void>;
}

