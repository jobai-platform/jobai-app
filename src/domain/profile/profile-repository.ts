import type { CandidateProfile } from "./candidate-profile";

export interface ProfileRepository {
  getCandidateProfile(candidateId: string): Promise<CandidateProfile>;
}
