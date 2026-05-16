import type { CandidateProfile } from "@/domain/profile/candidate-profile";
import type { ProfileRepository } from "@/domain/profile/profile-repository";

export class FakeProfileRepository implements ProfileRepository {
  async getCandidateProfile(candidateId: string): Promise<CandidateProfile> {
    return {
      id: candidateId,
      fullName: "Candidate Demo",
      location: "Lausanne, CH",
      targetRole: "Senior Product Manager AI",
      seniority: "Senior",
      cvStatus: "review_required",
      dataResidency: "switzerland",
    };
  }
}
