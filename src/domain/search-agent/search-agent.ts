export type SearchAgentRunStatus = "draft" | "ready" | "paused";

export type SearchAgentSummary = {
  id: string;
  status: SearchAgentRunStatus;
  targetRole: string;
  location: string;
  qualityThreshold: number;
  userApprovalRequired: boolean;
};
