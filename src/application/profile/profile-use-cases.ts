import type { ProfileRepository } from "@/domain/profile/profile-repository";

export function createProfileUseCases(profileRepository: ProfileRepository) {
  return {
    getCandidateProfile: (candidateId: string) =>
      profileRepository.getCandidateProfile(candidateId),
  };
}
