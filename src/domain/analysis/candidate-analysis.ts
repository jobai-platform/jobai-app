export type AnalysisStatus = "pending" | "processing" | "completed" | "failed";

export type AnalysisQualityTier = "fast" | "balanced" | "thorough";

export type MatchScore = {
  overall: number;
  skillsScore: number;
  experienceScore: number;
  locationScore: number;
  salaryScore: number;
  explanation: string;
};

export type CandidateAnalysis = {
  id: string;
  candidateId: string;
  jobPostingId: string;
  status: AnalysisStatus;
  qualityTier: AnalysisQualityTier | null;
  matchScore: MatchScore | null;
  tokensConsumed: number;
  createdAt: string;
  completedAt: string | null;
  failureReason: string | null;
};

export type CandidateJobMatch = {
  id: string;
  similarityScore: number;
  metadata: Record<string, unknown>;
};

