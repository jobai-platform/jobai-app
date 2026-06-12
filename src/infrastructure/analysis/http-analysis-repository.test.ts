import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { describe, expect, it, vi } from "vitest";
import type { AuthSession } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";
import { AnalysisNotReadyError, AnalysisSessionExpiredError } from "@/domain/analysis/analysis-errors";
import { HttpAnalysisRepository } from "./http-analysis-repository";

class FakeSessionStore implements SessionStore {
  constructor(private session: AuthSession | null) {}

  saveSession(session: AuthSession) {
    this.session = session;
  }

  clearSession() {
    this.session = null;
  }

  getSession() {
    return this.session;
  }

  saveOAuthState() {}
  getOAuthState() {
    return null;
  }
  clearOAuthState() {}
}

const session = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  user: {
    id: "candidate-1",
    email: "candidate@jobai.ch",
    name: "Candidate",
    role: "candidate",
  },
} satisfies AuthSession;

function createHarness() {
  const client = axios.create({ baseURL: "https://api.sovrum.test/api/v1", withCredentials: true });
  const mock = new MockAdapter(client);
  const store = new FakeSessionStore(session);
  const refreshSession = vi.fn().mockResolvedValue("new-access-token");
  const repository = new HttpAnalysisRepository({
    client,
    sessionStore: store,
    refreshSession,
  });

  return { client, mock, refreshSession, repository, store };
}

describe("HttpAnalysisRepository", () => {
  it("maps the backend summary endpoints to domain objects", async () => {
    const { mock, repository } = createHarness();
    mock.onGet("/candidates/candidate-1/analyses/").reply(200, [
      {
        id: "analysis-1",
        candidate_id: "candidate-1",
        job_posting_id: "job-1",
        status: "completed",
        quality_tier: "balanced",
        match_score: {
          overall: 0.91,
          skills_score: 0.9,
          experience_score: 0.92,
          location_score: 0.95,
          salary_score: 0.87,
          explanation: "Strong match.",
        },
        tokens_consumed: 42,
        created_at: "2026-06-12T09:30:00.000Z",
        completed_at: "2026-06-12T09:31:00.000Z",
        failure_reason: null,
      },
    ]);
    mock.onGet("/candidates/candidate-1/job-matches/").reply(200, [
      {
        id: "job-1",
        similarity_score: 0.96,
        metadata: { title: "Senior AI Product Manager" },
      },
    ]);

    await expect(repository.listCandidateAnalyses("candidate-1")).resolves.toEqual([
      expect.objectContaining({
        candidateId: "candidate-1",
        matchScore: expect.objectContaining({ overall: 0.91 }),
      }),
    ]);

    await expect(repository.listCandidateJobMatches("candidate-1", 3)).resolves.toEqual([
      expect.objectContaining({
        id: "job-1",
        similarityScore: 0.96,
      }),
    ]);
  });

  it("retries once after a 401 and refreshes the session", async () => {
    const { mock, refreshSession, repository } = createHarness();
    mock.onGet("/candidates/candidate-1/analyses/").replyOnce(401);
    mock.onGet("/candidates/candidate-1/analyses/").replyOnce(200, []);

    await expect(repository.listCandidateAnalyses("candidate-1")).resolves.toEqual([]);
    expect(refreshSession).toHaveBeenCalledOnce();
  });

  it("maps backend 404 on job matches to a not-ready error", async () => {
    const { mock, repository } = createHarness();
    mock.onGet("/candidates/candidate-1/job-matches/").reply(404, {
      code: "candidate_embedding_not_found",
    });

    await expect(repository.listCandidateJobMatches("candidate-1", 3)).rejects.toThrow(
      AnalysisNotReadyError,
    );
  });

  it("maps backend 401 to a session expired error", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/candidates/candidate-1/index").reply(401);

    await expect(repository.indexCandidateProfile("candidate-1")).rejects.toThrow(
      AnalysisSessionExpiredError,
    );
  });
});

