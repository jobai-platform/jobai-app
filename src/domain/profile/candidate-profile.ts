export type CandidateProfile = {
  id: string;
  fullName: string;
  location: string;
  targetRole: string;
  seniority: string;
  cvStatus: "missing" | "uploaded" | "review_required";
  dataResidency: "switzerland" | "eu";
};
