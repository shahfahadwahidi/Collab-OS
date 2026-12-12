import { describe, expect, it } from "vitest";
import {
  rankCreators,
  type CampaignMatchRequirements,
  type CreatorMatchProfile,
} from "@/lib/ai/matching";

const campaign: CampaignMatchRequirements = {
  niches: ["beauty"],
  audienceLocations: ["US"],
  platforms: ["instagram"],
  budgetMax: 1500,
  currency: "USD",
  minimumEngagementRate: 3,
  requiredFormats: ["reel"],
};
const creators: CreatorMatchProfile[] = [
  {
    id: "fit",
    name: "Good fit",
    niches: ["beauty"],
    audienceLocations: ["US"],
    platforms: ["instagram"],
    engagementRate: { value: 5, source: "verified" },
    baseRate: { value: 900, source: "creator_provided" },
    authenticityScore: { value: 0.92, source: "verified" },
    historicalPerformance: { value: 0.8, source: "verified" },
  },
  {
    id: "weak",
    name: "Weak fit",
    niches: ["gaming"],
    audienceLocations: ["DE"],
    platforms: ["youtube"],
    engagementRate: { value: 1, source: "creator_provided" },
    baseRate: { value: 4000, source: "creator_provided" },
  },
];

describe("rankCreators", () => {
  it("ranks multi-signal compatibility rather than follower count", () => {
    const [best, second] = rankCreators(campaign, creators);
    expect(best.creatorId).toBe("fit");
    expect(best.score).toBeGreaterThan(second.score);
    expect(best.explanation).toContain("recommendation, not an automatic eligibility decision");
  });
  it("marks missing or unverified evidence instead of fabricating it", () => {
    const [result] = rankCreators(campaign, [
      { ...creators[0], engagementRate: undefined, authenticityScore: undefined },
    ]);
    expect(result.evidence.some((item) => item.source === "unknown")).toBe(true);
    expect(result.explanation).toContain("not independently verified");
  });
});
