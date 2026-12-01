import { describe, expect, it, vi } from "vitest";
import { createProfileUseCases } from "./profile-use-cases";
import type {
  CandidateCvUploadInput,
  CandidateCvUploadResult,
  CandidateProfile,
  CandidateProfileInput,
  ProtectedFileAsset,
} from "@/domain/profile/candidate-profile";
import type { ProfileRepository } from "@/domain/profile/profile-repository";

function createProfile(): CandidateProfile {
  return {
    bio: "Bio",
    createdAt: "2026-06-12T08:00:00.000Z",
    currentTitle: "Senior PM",
    cvUrl: null,
    desiredSalaryMax: 160000,
    desiredSalaryMin: 140000,
    id: "profile-1",
    isComplete: true,
    preferredLocations: ["Lausanne"],
    remotePreference: "hybrid",
    skills: ["product strategy"],
    updatedAt: "2026-06-12T08:30:00.000Z",
    userId: "candidate-1",
    yearsOfExperience: 8,
  };
}

class FakeProfileRepository implements ProfileRepository {
  getCandidateProfile = vi.fn<(candidateId: string) => Promise<CandidateProfile>>();
  updateCandidateProfile = vi.fn<
    (candidateId: string, input: CandidateProfileInput) => Promise<CandidateProfile>
  >();
  uploadCandidateCv = vi.fn<
    (candidateId: string, input: CandidateCvUploadInput) => Promise<CandidateCvUploadResult>
  >();
  deleteCandidateCv = vi.fn<(candidateId: string) => Promise<void>>();
  downloadCandidateCv = vi.fn<(candidateId: string) => Promise<ProtectedFileAsset | null>>();
}

describe("createProfileUseCases", () => {
  it("delegates profile actions to the repository", async () => {
    const repository = new FakeProfileRepository();
    const profile = createProfile();
    const uploadResult = {
      contentType: "application/pdf",
      filename: "candidate.pdf",
      key: "cv/candidate.pdf",
      size: 42,
      url: "/api/v1/candidates/me/cv",
    };

    repository.getCandidateProfile.mockResolvedValue(profile);
    repository.updateCandidateProfile.mockResolvedValue(profile);
    repository.uploadCandidateCv.mockResolvedValue(uploadResult);
    repository.deleteCandidateCv.mockResolvedValue();

    const useCases = createProfileUseCases(repository);

    await expect(useCases.getCandidateProfile("candidate-1")).resolves.toBe(profile);
    await expect(
      useCases.updateCandidateProfile("candidate-1", {
        bio: "Bio",
        currentTitle: "Senior PM",
        cvUrl: null,
        desiredSalaryMax: 160000,
        desiredSalaryMin: 140000,
        preferredLocations: ["Lausanne"],
        remotePreference: "hybrid",
        skills: ["product strategy"],
        yearsOfExperience: 8,
      }),
    ).resolves.toBe(profile);
    await expect(
      useCases.uploadCandidateCv("candidate-1", {
        contentType: "application/pdf",
        data: new Uint8Array([1, 2, 3]),
        filename: "candidate.pdf",
      }),
    ).resolves.toEqual(uploadResult);
    await expect(useCases.deleteCandidateCv("candidate-1")).resolves.toBeUndefined();

    expect(repository.getCandidateProfile).toHaveBeenCalledWith("candidate-1");
    expect(repository.updateCandidateProfile).toHaveBeenCalledWith("candidate-1", expect.any(Object));
    expect(repository.uploadCandidateCv).toHaveBeenCalledWith("candidate-1", expect.any(Object));
    expect(repository.deleteCandidateCv).toHaveBeenCalledWith("candidate-1");
  });
});
