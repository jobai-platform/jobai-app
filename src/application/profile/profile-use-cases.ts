import type { ProfileRepository } from "@/domain/profile/profile-repository";
import type {
  CandidateCvUploadInput,
  CandidateCvUploadResult,
  CandidateProfileInput,
  ProtectedFileAsset,
} from "@/domain/profile/candidate-profile";

export function createProfileUseCases(profileRepository: ProfileRepository) {
  return {
    getCandidateProfile: (candidateId: string) =>
      profileRepository.getCandidateProfile(candidateId),
    updateCandidateProfile: (
      candidateId: string,
      input: CandidateProfileInput,
    ) => profileRepository.updateCandidateProfile(candidateId, input),
    uploadCandidateCv: (
      candidateId: string,
      input: CandidateCvUploadInput,
    ): Promise<CandidateCvUploadResult> =>
      profileRepository.uploadCandidateCv(candidateId, input),
    deleteCandidateCv: (candidateId: string) =>
      profileRepository.deleteCandidateCv(candidateId),
    downloadCandidateCv: (candidateId: string): Promise<ProtectedFileAsset | null> =>
      profileRepository.downloadCandidateCv(candidateId),
  };
}
