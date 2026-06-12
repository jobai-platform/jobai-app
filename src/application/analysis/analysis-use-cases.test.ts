import { describe, expect, it, vi } from "vitest";
import { createAnalysisUseCases } from "./analysis-use-cases";
import type { AnalysisRepository } from "@/domain/analysis/analysis-repository";
import { AnalysisNotReadyError } from "@/domain/analysis/analysis-errors";

class FakeAnalysisRepository implements AnalysisRepository {
  listCandidateAnalyses = vi.fn();
  listCandidateJobMatches = vi.fn();
  indexCandidateProfile = vi.fn();
}

describe("createAnalysisUseCases", () => {
  it("combines analyses and matches into a summary", async () => {
    const repository = new FakeAnalysisRepository();
    repository.listCandidateAnalyses.mockResolvedValue([
      {
        candidateId: "candidate-1",
        completedAt: "2026-06-12T09:31:00.000Z",
        createdAt: "2026-06-12T09:30:00.000Z",
        failureReason: null,
        id: "analysis-1",
        jobPostingId: "job-1",
        matchScore: null,
        qualityTier: "balanced",
        status: "completed",
        tokensConsumed: 42,
      },
    ]);
    repository.listCandidateJobMatches.mockResolvedValue([
      { id: "job-1", similarityScore: 0.93, metadata: { title: "Backend Engineer" } },
    ]);

    const useCases = createAnalysisUseCases(repository);
    const summary = await useCases.getCandidateAnalysisSummary("candidate-1");

    expect(summary.isIndexed).toBe(true);
    expect(summary.latestAnalysis?.id).toBe("analysis-1");
    expect(summary.jobMatches).toHaveLength(1);
    expect(repository.listCandidateAnalyses).toHaveBeenCalledWith("candidate-1");
    expect(repository.listCandidateJobMatches).toHaveBeenCalledWith("candidate-1", 3);
  });

  it("marks the summary as not indexed when the backend returns candidate_embedding_not_found", async () => {
    const repository = new FakeAnalysisRepository();
    repository.listCandidateAnalyses.mockResolvedValue([]);
    repository.listCandidateJobMatches.mockRejectedValue(new AnalysisNotReadyError());

    const useCases = createAnalysisUseCases(repository);
    const summary = await useCases.getCandidateAnalysisSummary("candidate-1");

    expect(summary.isIndexed).toBe(false);
    expect(summary.jobMatches).toHaveLength(0);
  });

  it("delegates profile indexing to the repository", async () => {
    const repository = new FakeAnalysisRepository();
    const useCases = createAnalysisUseCases(repository);

    await expect(useCases.indexCandidateProfile("candidate-1")).resolves.toBeUndefined();
    expect(repository.indexCandidateProfile).toHaveBeenCalledWith("candidate-1");
  });
});

