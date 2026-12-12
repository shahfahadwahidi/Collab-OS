"use server";

import { z } from "zod";
import { generateCampaignDraft } from "@/lib/ai/campaign-generator";
import { askCampaignAssistant } from "@/lib/ai/campaign-assistant";
import { improveCreatorProfile } from "@/lib/ai/creator-profile-assistant";
import { rankCreatorsForCampaign } from "@/lib/ai/matching-service";

const brandOnly = async () => {
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Authentication required");
  const { data: brand } = await supabase
    .from("brands")
    .select("id")
    .eq("profile_id", data.user.id)
    .maybeSingle();
  if (!brand) throw new Error("Brand account required");
};
export async function generateCampaignWithAI(input: unknown) {
  await brandOnly();
  return generateCampaignDraft(input);
}
export async function askCampaignQuestion(input: unknown) {
  await brandOnly();
  return askCampaignAssistant(input);
}
export async function getCreatorRecommendations(campaignId: string) {
  await brandOnly();
  return rankCreatorsForCampaign(z.string().uuid().parse(campaignId));
}
export async function improveProfileWithAI(input: unknown) {
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Authentication required");
  const { data: creator } = await supabase
    .from("creator_profiles")
    .select("id")
    .eq("profile_id", data.user.id)
    .maybeSingle();
  if (!creator) throw new Error("Creator account required");
  return improveCreatorProfile(input);
}
