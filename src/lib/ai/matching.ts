export type EvidenceSource = "verified" | "creator_provided" | "unknown";

export interface CampaignMatchRequirements {
  niches: string[];
  audienceLocations: string[];
  platforms: string[];
  budgetMax: number;
  currency: string;
  minimumEngagementRate?: number;
  requiredFormats?: string[];
}
export interface CreatorMatchProfile {
  id: string;
  name: string;
  niches: string[];
  audienceLocations: string[];
  platforms: string[];
  engagementRate?: { value: number; source: EvidenceSource };
  baseRate?: { value: number; source: EvidenceSource };
  authenticityScore?: { value: number; source: EvidenceSource };
  historicalPerformance?: { value: number; source: EvidenceSource };
}
export interface MatchBreakdown {
  nicheRelevance: number;
  locationCompatibility: number;
  platformCompatibility: number;
  engagementQuality: number;
  budgetCompatibility: number;
  audienceAuthenticity: number;
  historicalPerformance: number;
}
export interface CreatorMatchResult {
  creatorId: string;
  creatorName: string;
  score: number;
  breakdown: MatchBreakdown;
  explanation: string;
  evidence: Array<{ signal: string; source: EvidenceSource }>;
}

const weights: Record<keyof MatchBreakdown, number> = {
  nicheRelevance: 0.25,
  locationCompatibility: 0.15,
  platformCompatibility: 0.15,
  engagementQuality: 0.15,
  budgetCompatibility: 0.1,
  audienceAuthenticity: 0.1,
  historicalPerformance: 0.1,
};
const normalize = (value: string) => value.trim().toLocaleLowerCase();
const overlap = (wanted: string[], actual: string[]) => {
  const wantedSet = new Set(wanted.map(normalize));
  const actualSet = new Set(actual.map(normalize));
  return wantedSet.size === 0
    ? 0.5
    : [...wantedSet].filter((item) => actualSet.has(item)).length / wantedSet.size;
};
const sourcedValue = (
  field: { value: number; source: EvidenceSource } | undefined,
  fallback = 0.5,
) =>
  field?.source === "unknown" || !field
    ? fallback
    : Math.max(0, Math.min(1, field.value > 1 ? field.value / 100 : field.value));

export function rankCreators(
  campaign: CampaignMatchRequirements,
  creators: CreatorMatchProfile[],
): CreatorMatchResult[] {
  return creators
    .map((creator) => {
      const breakdown: MatchBreakdown = {
        nicheRelevance: overlap(campaign.niches, creator.niches),
        locationCompatibility: overlap(campaign.audienceLocations, creator.audienceLocations),
        platformCompatibility: overlap(campaign.platforms, creator.platforms),
        engagementQuality:
          campaign.minimumEngagementRate === undefined || creator.engagementRate === undefined
            ? 0.5
            : sourcedValue({
                value: Math.min(
                  creator.engagementRate.value / Math.max(campaign.minimumEngagementRate, 0.01),
                  1,
                ),
                source: creator.engagementRate.source,
              }),
        budgetCompatibility:
          creator.baseRate === undefined
            ? 0.5
            : creator.baseRate.value <= campaign.budgetMax
              ? 1
              : Math.max(
                  0,
                  1 -
                    (creator.baseRate.value - campaign.budgetMax) / Math.max(campaign.budgetMax, 1),
                ),
        audienceAuthenticity: sourcedValue(creator.authenticityScore),
        historicalPerformance: sourcedValue(creator.historicalPerformance),
      };
      const score = Math.round(
        Object.entries(breakdown).reduce(
          (total, [key, value]) => total + value * weights[key as keyof MatchBreakdown],
          0,
        ) * 100,
      );
      const evidence = [
        {
          signal: `${Math.round(breakdown.nicheRelevance * 100)}% niche overlap`,
          source: "verified" as EvidenceSource,
        },
        {
          signal: `${Math.round(breakdown.platformCompatibility * 100)}% platform fit`,
          source: "verified" as EvidenceSource,
        },
        {
          signal: creator.engagementRate
            ? `${creator.engagementRate.value}% engagement rate`
            : "Engagement rate unavailable",
          source: creator.engagementRate?.source ?? ("unknown" as EvidenceSource),
        },
        {
          signal: creator.baseRate
            ? `${creator.baseRate.value} ${campaign.currency} base rate`
            : "Base rate unavailable",
          source: creator.baseRate?.source ?? "unknown",
        },
        {
          signal: creator.authenticityScore
            ? `${Math.round(creator.authenticityScore.value)}% authenticity signal`
            : "Authenticity signal unavailable",
          source: creator.authenticityScore?.source ?? ("unknown" as EvidenceSource),
        },
      ];
      const explanation = `${creator.name} scores ${score}/100 because of ${Math.round(breakdown.nicheRelevance * 100)}% niche alignment, ${Math.round(breakdown.platformCompatibility * 100)}% platform compatibility, and ${Math.round(breakdown.locationCompatibility * 100)}% audience-location compatibility. ${creator.engagementRate?.source === "verified" ? "Verified engagement data supports the engagement signal." : "Engagement data is not independently verified."} This is a recommendation, not an automatic eligibility decision.`;
      return {
        creatorId: creator.id,
        creatorName: creator.name,
        score,
        breakdown,
        explanation,
        evidence,
      };
    })
    .sort((left, right) => right.score - left.score);
}
