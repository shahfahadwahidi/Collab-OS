export type UserRole = "brand" | "creator" | "agency" | "admin";

export type CampaignStatus = "draft" | "active" | "in_review" | "completed" | "archived";

export interface CampaignSummary {
  id: string;
  name: string;
  status: CampaignStatus;
  creatorCount: number;
  creatorTarget: number;
  completionPercent: number;
}
