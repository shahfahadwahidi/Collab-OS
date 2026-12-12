import { createClient } from "@/lib/supabase/server";
import { rankCreators, type CreatorMatchResult } from "./matching";

/**
 * Builds explainable match inputs from persisted records. Missing audience
 * authenticity, audience geography, and historical outcomes remain unknown;
 * they are never inferred from follower count or profile location.
 */
export async function rankCreatorsForCampaign(campaignId: string): Promise<CreatorMatchResult[]> {
  const supabase = await createClient();
  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .select(
      "id,budget_max,currency,campaign_eligibility(niches,locations,platforms,content_formats,min_engagement_rate)",
    )
    .eq("id", campaignId)
    .maybeSingle();
  if (campaignError) throw new Error(campaignError.message);
  if (!campaign) throw new Error("Campaign not found.");
  const eligibility = campaign.campaign_eligibility;
  const { data: creatorProfiles, error: creatorsError } = await supabase
    .from("creator_profiles")
    .select("id,profile_id,niche,engagement_rate,base_rate,is_available")
    .eq("is_available", true);
  if (creatorsError) throw new Error(creatorsError.message);
  const profileIds = creatorProfiles?.map((creator) => creator.profile_id) ?? [];
  const { data: profiles, error: profilesError } = profileIds.length
    ? await supabase.from("profiles").select("id,display_name").in("id", profileIds)
    : { data: [], error: null };
  if (profilesError) throw new Error(profilesError.message);
  const creatorIds = creatorProfiles?.map((creator) => creator.id) ?? [];
  const { data: socials, error: socialsError } = creatorIds.length
    ? await supabase
        .from("creator_social_accounts")
        .select("creator_profile_id,platform")
        .in("creator_profile_id", creatorIds)
    : { data: [], error: null };
  if (socialsError) throw new Error(socialsError.message);
  const names = new Map((profiles ?? []).map((profile) => [profile.id, profile.display_name]));
  const platforms = new Map<string, string[]>();
  for (const social of socials ?? []) {
    platforms.set(social.creator_profile_id, [
      ...(platforms.get(social.creator_profile_id) ?? []),
      social.platform,
    ]);
  }
  return rankCreators(
    {
      niches: eligibility?.niches ?? [],
      audienceLocations: eligibility?.locations ?? [],
      platforms: eligibility?.platforms ?? [],
      budgetMax: campaign.budget_max ?? Number.MAX_SAFE_INTEGER,
      currency: campaign.currency,
      minimumEngagementRate: eligibility?.min_engagement_rate ?? undefined,
      requiredFormats: eligibility?.content_formats ?? [],
    },
    (creatorProfiles ?? []).map((creator) => ({
      id: creator.id,
      name: names.get(creator.profile_id) ?? "Creator",
      niches: [creator.niche],
      audienceLocations: [],
      platforms: platforms.get(creator.id) ?? [],
      engagementRate:
        creator.engagement_rate == null
          ? undefined
          : { value: creator.engagement_rate, source: "creator_provided" as const },
      baseRate:
        creator.base_rate == null
          ? undefined
          : { value: creator.base_rate, source: "creator_provided" as const },
      authenticityScore: undefined,
      historicalPerformance: undefined,
    })),
  );
}
