import axios, { AxiosError, AxiosHeaders, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { AnalysisNotReadyError, AnalysisSessionExpiredError } from "@/domain/analysis/analysis-errors";
import type { AnalysisRepository } from "@/domain/analysis/analysis-repository";
import type { CandidateAnalysis, CandidateJobMatch } from "@/domain/analysis/candidate-analysis";
import type { SessionStore } from "@/domain/auth/session-store";
import { env } from "@/shared/config/env";

type AnalysisDto = {
  id: string;
  candidate_id: string;
  job_posting_id: string;
  status: CandidateAnalysis["status"];
  quality_tier: CandidateAnalysis["qualityTier"];
  match_score: {
    overall: number;
    skills_score: number;
    experience_score: number;
    location_score: number;
    salary_score: number;
    explanation: string;
  } | null;
  tokens_consumed: number;
  created_at: string;
  completed_at: string | null;
  failure_reason: string | null;
};

type JobMatchDto = {
  id: string;
  similarity_score: number;
  metadata: Record<string, unknown>;
};

type AnalysisRetryConfig = InternalAxiosRequestConfig & {
  _analysisRetry?: boolean;
};

type HttpAnalysisRepositoryOptions = {
  client?: AxiosInstance;
  sessionStore: SessionStore;
  refreshSession: () => Promise<string>;
};

export class HttpAnalysisRepository implements AnalysisRepository {
  private readonly client: AxiosInstance;
  private readonly sessionStore: SessionStore;
  private readonly refreshSession: () => Promise<string>;

  constructor(options: HttpAnalysisRepositoryOptions) {
    this.client = options.client ?? createAnalysisHttpClient();
    this.sessionStore = options.sessionStore;
    this.refreshSession = options.refreshSession;
    this.installInterceptors();
  }

  async listCandidateAnalyses(candidateId: string): Promise<CandidateAnalysis[]> {
    try {
      const response = await this.client.get<AnalysisDto[]>(`/candidates/${candidateId}/analyses/`);
      return response.data.map(toCandidateAnalysis);
    } catch (error) {
      throw toAnalysisError(error);
    }
  }

  async listCandidateJobMatches(candidateId: string, topK = 3): Promise<CandidateJobMatch[]> {
    try {
      const response = await this.client.get<JobMatchDto[]>(
        `/candidates/${candidateId}/job-matches/`,
        { params: { top_k: topK } },
      );
      return response.data.map(toCandidateJobMatch);
    } catch (error) {
      throw toAnalysisError(error);
    }
  }

  async indexCandidateProfile(candidateId: string): Promise<void> {
    try {
      await this.client.post(`/candidates/${candidateId}/index`);
    } catch (error) {
      throw toAnalysisError(error);
    }
  }

  private installInterceptors() {
    this.client.interceptors.request.use((config) => {
      const session = this.sessionStore.getSession();
      if (!session) return config;

      const headers = AxiosHeaders.from(config.headers);
      headers.set("Authorization", `Bearer ${session.accessToken}`);
      config.headers = headers;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const config = error.config as AnalysisRetryConfig | undefined;
        if (!config || error.response?.status !== 401 || config._analysisRetry) {
          throw error;
        }

        config._analysisRetry = true;
        try {
          const accessToken = await this.refreshSession();
          const headers = AxiosHeaders.from(config.headers);
          headers.set("Authorization", `Bearer ${accessToken}`);
          config.headers = headers;
          return this.client.request(config);
        } catch {
          throw new AnalysisSessionExpiredError();
        }
      },
    );
  }
}

function createAnalysisHttpClient() {
  return axios.create({
    baseURL: env.apiBaseUrl,
    withCredentials: true,
  });
}

function toCandidateAnalysis(dto: AnalysisDto): CandidateAnalysis {
  return {
    id: dto.id,
    candidateId: dto.candidate_id,
    jobPostingId: dto.job_posting_id,
    status: dto.status,
    qualityTier: dto.quality_tier,
    matchScore: dto.match_score
      ? {
          overall: dto.match_score.overall,
          skillsScore: dto.match_score.skills_score,
          experienceScore: dto.match_score.experience_score,
          locationScore: dto.match_score.location_score,
          salaryScore: dto.match_score.salary_score,
          explanation: dto.match_score.explanation,
        }
      : null,
    tokensConsumed: dto.tokens_consumed,
    createdAt: dto.created_at,
    completedAt: dto.completed_at,
    failureReason: dto.failure_reason,
  };
}

function toCandidateJobMatch(dto: JobMatchDto): CandidateJobMatch {
  return {
    id: dto.id,
    similarityScore: dto.similarity_score,
    metadata: dto.metadata,
  };
}

function toAnalysisError(error: unknown) {
  if (error instanceof AnalysisSessionExpiredError || error instanceof AnalysisNotReadyError) {
    return error;
  }

  if (!axios.isAxiosError(error)) {
    return new Error("Impossible de charger les analyses candidates");
  }

  if (error.response?.status === 404) {
    const code = typeof error.response.data === "object" && error.response.data
      ? String((error.response.data as { code?: unknown }).code ?? "")
      : "";
    if (code === "candidate_embedding_not_found") {
      return new AnalysisNotReadyError();
    }
  }

  if (error.response?.status === 401) {
    return new AnalysisSessionExpiredError();
  }

  return new Error("Impossible de charger les analyses candidates");
}

