import type {
  CandidateCvUploadInput,
  CandidateCvUploadResult,
  CandidateProfile,
  CandidateProfileInput,
} from "@/domain/profile/candidate-profile";
import type { ProfileRepository } from "@/domain/profile/profile-repository";

const now = new Date("2026-06-12T08:00:00.000Z").toISOString();

export class FakeProfileRepository implements ProfileRepository {
  async getCandidateProfile(candidateId: string): Promise<CandidateProfile> {
    return {
      id: `profile-${candidateId}`,
      userId: candidateId,
      currentTitle: "Senior Product Manager AI",
      yearsOfExperience: 8,
      skills: ["product strategy", "ai", "discovery"],
      desiredSalaryMin: 140000,
      desiredSalaryMax: 165000,
      preferredLocations: ["Lausanne", "Remote"],
      remotePreference: "hybrid",
      bio: "Product leader focused on AI workflows and sovereign hiring systems.",
      cvUrl: "/api/v1/candidates/me/cv",
      isComplete: true,
      createdAt: now,
      updatedAt: now,
    };
  }

  async updateCandidateProfile(
    candidateId: string,
    input: CandidateProfileInput,
  ): Promise<CandidateProfile> {
    const current = await this.getCandidateProfile(candidateId);
    return {
      ...current,
      ...input,
      id: current.id,
      userId: candidateId,
      isComplete: Boolean(input.currentTitle) && input.skills.length > 0,
      updatedAt: new Date("2026-06-12T09:00:00.000Z").toISOString(),
    };
  }

  async uploadCandidateCv(
    candidateId: string,
    input: CandidateCvUploadInput,
  ): Promise<CandidateCvUploadResult> {
    void candidateId;
    return {
      key: `cv/${input.filename}`,
      filename: input.filename,
      url: "/api/v1/candidates/me/cv",
      size: input.data.byteLength,
      contentType: input.contentType,
    };
  }

  async deleteCandidateCv(candidateId: string): Promise<void> {
    void candidateId;
  }

  async downloadCandidateCv(candidateId: string) {
    void candidateId;
    return null;
  }
}
