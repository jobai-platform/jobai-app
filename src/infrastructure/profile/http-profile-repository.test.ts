import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { describe, expect, it, vi } from "vitest";
import {
  ProfileError,
  ProfileNotFoundError,
  ProfileSessionExpiredError,
  ProfileValidationError,
} from "@/domain/profile/profile-errors";
import type { AuthSession } from "@/domain/auth/auth-session";
import type { SessionStore } from "@/domain/auth/session-store";
import { HttpProfileRepository } from "./http-profile-repository";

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

const profileDto = {
  id: "profile-1",
  user_id: "candidate-1",
  current_title: "Senior Product Manager AI",
  years_of_experience: 8,
  skills: ["product strategy", "ai"],
  desired_salary_min: 140000,
  desired_salary_max: 165000,
  preferred_locations: ["Lausanne", "Remote"],
  remote_preference: "hybrid",
  bio: "Product leader.",
  cv_url: "/api/v1/candidates/me/cv",
  is_complete: true,
  created_at: "2026-06-12T08:00:00.000Z",
  updated_at: "2026-06-12T09:00:00.000Z",
};

function createHarness() {
  const client = axios.create({ baseURL: "https://api.sovrum.test/api/v1", withCredentials: true });
  const mock = new MockAdapter(client);
  const store = new FakeSessionStore(session);
  const refreshSession = vi.fn().mockResolvedValue("new-access-token");
  const repository = new HttpProfileRepository({
    client,
    sessionStore: store,
    refreshSession,
  });

  return { client, mock, refreshSession, repository, store };
}

describe("HttpProfileRepository", () => {
  it("maps the backend profile DTO to the domain model", async () => {
    const { mock, repository } = createHarness();
    mock.onGet("/candidates/me/profile").reply(200, profileDto);

    await expect(repository.getCandidateProfile("candidate-1")).resolves.toEqual({
      bio: "Product leader.",
      createdAt: "2026-06-12T08:00:00.000Z",
      currentTitle: "Senior Product Manager AI",
      cvUrl: "/api/v1/candidates/me/cv",
      desiredSalaryMax: 165000,
      desiredSalaryMin: 140000,
      id: "profile-1",
      isComplete: true,
      preferredLocations: ["Lausanne", "Remote"],
      remotePreference: "hybrid",
      skills: ["product strategy", "ai"],
      updatedAt: "2026-06-12T09:00:00.000Z",
      userId: "candidate-1",
      yearsOfExperience: 8,
    });

    expect(mock.history.get[0].headers?.Authorization).toBe("Bearer access-token");
  });

  it("sends the backend update DTO and keeps null fields intact", async () => {
    const { mock, repository } = createHarness();
    mock.onPut("/candidates/me/profile").reply(200, profileDto);

    await expect(
      repository.updateCandidateProfile("candidate-1", {
        currentTitle: "",
        yearsOfExperience: null,
        skills: [],
        desiredSalaryMin: null,
        desiredSalaryMax: null,
        preferredLocations: [],
        remotePreference: "any",
        bio: "",
        cvUrl: null,
      }),
    ).resolves.toEqual(expect.objectContaining({ userId: "candidate-1" }));

    expect(JSON.parse(mock.history.put[0].data)).toEqual({
      bio: "",
      cv_url: null,
      current_title: "",
      desired_salary_max: null,
      desired_salary_min: null,
      preferred_locations: [],
      remote_preference: "any",
      skills: [],
      years_of_experience: null,
    });
  });

  it("uploads a CV using multipart form data", async () => {
    const { mock, repository } = createHarness();
    mock.onPost("/candidates/me/cv").reply(201, {
      key: "cv/candidate.pdf",
      url: "/api/v1/candidates/me/cv",
      size: 42,
      content_type: "application/pdf",
    });

    await expect(
      repository.uploadCandidateCv("candidate-1", {
        filename: "candidate.pdf",
        contentType: "application/pdf",
        data: new Uint8Array([1, 2, 3]),
      }),
    ).resolves.toEqual({
      contentType: "application/pdf",
      filename: "candidate.pdf",
      key: "cv/candidate.pdf",
      size: 42,
      url: "/api/v1/candidates/me/cv",
    });

    const formData = mock.history.post[0].data as FormData;
    expect(formData.get("file")).not.toBeNull();
  });

  it("downloads the protected CV as binary data", async () => {
    const { mock, repository } = createHarness();
    mock.onGet("/candidates/me/cv").reply(200, new Uint8Array([1, 2, 3]).buffer, {
      "content-disposition": 'attachment; filename="candidate.pdf"',
      "content-type": "application/pdf",
    });

    await expect(repository.downloadCandidateCv("candidate-1")).resolves.toEqual({
      contentType: "application/pdf",
      data: new Uint8Array([1, 2, 3]),
      filename: "candidate.pdf",
    });
    expect(mock.history.get[0].headers?.Authorization).toBe("Bearer access-token");

    mock.onGet("/candidates/me/cv").reply(404);
    await expect(repository.downloadCandidateCv("candidate-1")).resolves.toBeNull();
  });

  it("retries once after a 401 and refreshes the session", async () => {
    const { mock, refreshSession, repository } = createHarness();
    mock.onGet("/candidates/me/profile").replyOnce(401);
    mock.onGet("/candidates/me/profile").replyOnce(200, profileDto);

    await expect(repository.getCandidateProfile("candidate-1")).resolves.toMatchObject({
      currentTitle: "Senior Product Manager AI",
    });

    expect(refreshSession).toHaveBeenCalledOnce();
  });

  it("keeps the session when the retried profile request still returns 401", async () => {
    const { mock, refreshSession, repository, store } = createHarness();
    mock.onGet("/candidates/me/profile").replyOnce(401);
    mock.onGet("/candidates/me/profile").replyOnce(401);

    await expect(repository.getCandidateProfile("candidate-1")).rejects.toThrow(ProfileError);

    expect(refreshSession).toHaveBeenCalledOnce();
    expect(store.getSession()).toEqual(session);
  });

  it("maps backend errors to stable profile errors", async () => {
    const { mock, repository } = createHarness();
    mock.onGet("/candidates/me/profile").replyOnce(404);
    await expect(repository.getCandidateProfile("candidate-1")).rejects.toThrow(ProfileNotFoundError);

    mock.onPut("/candidates/me/profile").replyOnce(422);
    await expect(
      repository.updateCandidateProfile("candidate-1", {
        currentTitle: "",
        yearsOfExperience: null,
        skills: [],
        desiredSalaryMin: null,
        desiredSalaryMax: null,
        preferredLocations: [],
        remotePreference: "any",
        bio: "",
        cvUrl: null,
      }),
    ).rejects.toThrow(ProfileValidationError);

    const expiredHarness = createHarness();
    expiredHarness.mock.onDelete("/candidates/me/cv").replyOnce(401);
    expiredHarness.refreshSession.mockRejectedValueOnce(new Error("expired"));
    await expect(
      expiredHarness.repository.deleteCandidateCv("candidate-1"),
    ).rejects.toThrow(ProfileSessionExpiredError);
  });
});
