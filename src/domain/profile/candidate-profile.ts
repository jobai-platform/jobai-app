export type RemotePreference = "remote" | "hybrid" | "onsite" | "any";

export type CandidateProfile = {
  id: string | null;
  userId: string;
  currentTitle: string;
  yearsOfExperience: number | null;
  skills: string[];
  desiredSalaryMin: number | null;
  desiredSalaryMax: number | null;
  preferredLocations: string[];
  remotePreference: RemotePreference;
  bio: string;
  cvUrl: string | null;
  isComplete: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CandidateProfileInput = {
  currentTitle: string;
  yearsOfExperience: number | null;
  skills: string[];
  desiredSalaryMin: number | null;
  desiredSalaryMax: number | null;
  preferredLocations: string[];
  remotePreference: RemotePreference;
  bio: string;
  cvUrl: string | null;
};

export type CandidateCvUploadInput = {
  filename: string;
  contentType: string;
  data: Uint8Array;
};

export type CandidateCvUploadResult = {
  key: string;
  filename?: string;
  url: string;
  size: number;
  contentType: string;
};

export type ProtectedFileAsset = {
  data: Uint8Array;
  contentType: string;
  filename?: string;
};
