import type {
  CandidateCvUploadInput,
  CandidateCvUploadResult,
  CandidateProfile,
  CandidateProfileInput,
} from "./candidate-profile";

export interface ProfileRepository {
  getCandidateProfile(candidateId: string): Promise<CandidateProfile>;
  updateCandidateProfile(
    candidateId: string,
    input: CandidateProfileInput,
  ): Promise<CandidateProfile>;
  uploadCandidateCv(
    candidateId: string,
    input: CandidateCvUploadInput,
  ): Promise<CandidateCvUploadResult>;
  deleteCandidateCv(candidateId: string): Promise<void>;
}
