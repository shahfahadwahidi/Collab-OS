import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export const campaignInputSchema = z.object({
  name: z.string().trim().min(3).max(160),
  brief: z.string().trim().min(30).max(10000),
  budgetMin: z.coerce.number().nonnegative().optional(),
  budgetMax: z.coerce.number().positive().optional(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  applicationDeadline: z.string().datetime().optional(),
  campaignStart: z.string().datetime().optional(),
  campaignEnd: z.string().datetime().optional(),
  categoryId: z.string().uuid().optional(),
});

export const eligibilitySchema = z.object({
  niches: z.array(z.string().trim().min(1).max(80)).min(1),
  platforms: z.array(z.enum(["instagram", "youtube", "tiktok", "x", "other"])).min(1),
  locations: z.array(z.string().trim().min(1).max(80)).default([]),
  contentFormats: z.array(z.string().trim().min(1).max(80)).min(1),
  minFollowers: z.number().int().nonnegative().optional(),
  maxFollowers: z.number().int().positive().optional(),
  minEngagementRate: z.number().min(0).max(100).optional(),
});

async function getOwnBrandId() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw new Error("Authentication required");
  const { data: brand, error } = await supabase
    .from("brands")
    .select("id")
    .eq("profile_id", userData.user.id)
    .single();
  if (error || !brand) throw new Error("Brand account required");
  return { supabase, brandId: brand.id, userId: userData.user.id };
}

export async function createCampaign(input: unknown, eligibility?: unknown) {
  const data = campaignInputSchema.parse(input);
  const parsedEligibility = eligibility ? eligibilitySchema.parse(eligibility) : undefined;
  const { supabase, brandId } = await getOwnBrandId();
  const { data: campaign, error } = await supabase
    .from("campaigns")
    .insert({
      brand_id: brandId,
      name: data.name,
      brief: data.brief,
      budget_min: data.budgetMin,
      budget_max: data.budgetMax,
      currency: data.currency,
      application_deadline: data.applicationDeadline,
      campaign_start: data.campaignStart,
      campaign_end: data.campaignEnd,
      category_id: data.categoryId,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (parsedEligibility) {
    const { error: eligibilityError } = await supabase.from("campaign_eligibility").insert({
      campaign_id: campaign.id,
      niches: parsedEligibility.niches,
      platforms: parsedEligibility.platforms,
      locations: parsedEligibility.locations,
      content_formats: parsedEligibility.contentFormats,
      min_followers: parsedEligibility.minFollowers,
      max_followers: parsedEligibility.maxFollowers,
      min_engagement_rate: parsedEligibility.minEngagementRate,
    });
    if (eligibilityError) {
      await supabase.from("campaigns").delete().eq("id", campaign.id).eq("brand_id", brandId);
      throw new Error(eligibilityError.message);
    }
  }
  return campaign;
}

export async function saveAiCampaignDraft(input: unknown, eligibility: unknown) {
  const data = campaignInputSchema.parse(input);
  const criteria = eligibilitySchema.parse(eligibility);
  const { supabase, brandId } = await getOwnBrandId();
  const { data: campaign, error } = await supabase
    .from("campaigns")
    .insert({
      brand_id: brandId,
      name: data.name,
      brief: data.brief,
      budget_min: data.budgetMin,
      budget_max: data.budgetMax,
      currency: data.currency,
      application_deadline: data.applicationDeadline,
      campaign_start: data.campaignStart,
      campaign_end: data.campaignEnd,
      category_id: data.categoryId,
      ai_generated: true,
    })
    .select()
    .single();
  if (error || !campaign) throw new Error(error?.message ?? "Could not save AI campaign draft");
  const { error: criteriaError } = await supabase.from("campaign_eligibility").insert({
    campaign_id: campaign.id,
    niches: criteria.niches,
    platforms: criteria.platforms,
    locations: criteria.locations,
    content_formats: criteria.contentFormats,
    min_followers: criteria.minFollowers,
    max_followers: criteria.maxFollowers,
    min_engagement_rate: criteria.minEngagementRate,
  });
  if (criteriaError) throw new Error(criteriaError.message);
  return campaign;
}

export async function approveAiCampaign(campaignId: string) {
  const { supabase } = await getOwnBrandId();
  const { data, error } = await supabase.rpc("approve_ai_campaign", {
    target_campaign_id: z.string().uuid().parse(campaignId),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function saveCampaignDraft(campaignId: string, input: unknown, eligibility?: unknown) {
  const data = campaignInputSchema.parse(input);
  const parsedEligibility = eligibility ? eligibilitySchema.parse(eligibility) : undefined;
  const { supabase, brandId } = await getOwnBrandId();
  const { data: campaign, error } = await supabase
    .from("campaigns")
    .update({
      name: data.name,
      brief: data.brief,
      budget_min: data.budgetMin,
      budget_max: data.budgetMax,
      currency: data.currency,
      application_deadline: data.applicationDeadline,
      campaign_start: data.campaignStart,
      campaign_end: data.campaignEnd,
      category_id: data.categoryId,
    })
    .eq("id", campaignId)
    .eq("brand_id", brandId)
    .eq("status", "draft")
    .select()
    .single();
  if (error || !campaign)
    throw new Error(error?.message ?? "Draft not found or not owned by this brand");
  if (parsedEligibility) {
    const { error: eligibilityError } = await supabase.from("campaign_eligibility").upsert({
      campaign_id: campaignId,
      niches: parsedEligibility.niches,
      platforms: parsedEligibility.platforms,
      locations: parsedEligibility.locations,
      content_formats: parsedEligibility.contentFormats,
      min_followers: parsedEligibility.minFollowers,
      max_followers: parsedEligibility.maxFollowers,
      min_engagement_rate: parsedEligibility.minEngagementRate,
    });
    if (eligibilityError) throw new Error(eligibilityError.message);
  }
  return campaign;
}

export async function getOwnedCampaign(campaignId: string) {
  const { supabase, brandId } = await getOwnBrandId();
  const { data, error } = await supabase
    .from("campaigns")
    .select("*, campaign_eligibility(*)")
    .eq("id", z.string().uuid().parse(campaignId))
    .eq("brand_id", brandId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function publishCampaign(campaignId: string) {
  const { supabase } = await getOwnBrandId();
  const { data, error } = await supabase.rpc("publish_campaign", {
    target_campaign_id: campaignId,
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function changeCampaignStatus(
  campaignId: string,
  status: "active" | "in_review" | "completed" | "archived",
) {
  const { supabase } = await getOwnBrandId();
  const { data, error } = await supabase.rpc("set_campaign_status", {
    target_campaign_id: campaignId,
    next_status: status,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function listPublishedCampaigns(filters: {
  niche?: string;
  platform?: string;
  location?: string;
  budgetMax?: number;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(filters.page ?? 1, 1);
  const pageSize = Math.min(Math.max(filters.pageSize ?? 12, 1), 50);
  const supabase = await createClient();
  let query = supabase
    .from("campaigns")
    .select("*, campaign_eligibility!inner(*)", { count: "exact" })
    .in("status", ["active", "in_review"])
    .range((page - 1) * pageSize, page * pageSize - 1)
    .order("created_at", { ascending: false });
  if (filters.budgetMax !== undefined) query = query.lte("budget_min", filters.budgetMax);
  if (filters.niche) query = query.contains("campaign_eligibility.niches", [filters.niche]);
  if (filters.platform)
    query = query.contains("campaign_eligibility.platforms", [filters.platform]);
  if (filters.location)
    query = query.contains("campaign_eligibility.locations", [filters.location]);
  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  return {
    data,
    count: count ?? 0,
    page,
    pageSize,
    totalPages: Math.ceil((count ?? 0) / pageSize),
  };
}

export async function applyToCampaign(campaignId: string, pitch: string, proposedRate: number) {
  const parsed = z
    .object({
      campaignId: z.string().uuid(),
      pitch: z.string().trim().min(30).max(5000),
      proposedRate: z.number().nonnegative(),
    })
    .parse({ campaignId, pitch, proposedRate });
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("apply_to_campaign", {
    target_campaign_id: parsed.campaignId,
    application_pitch: parsed.pitch,
    application_rate: parsed.proposedRate,
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function withdrawApplication(applicationId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("withdraw_application", {
    target_application_id: z.string().uuid().parse(applicationId),
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function inviteCreator(campaignId: string, creatorProfileId: string, message: string) {
  const supabase = await createClient();
  const parsed = z
    .object({
      campaignId: z.string().uuid(),
      creatorProfileId: z.string().uuid(),
      message: z.string().trim().max(2000),
    })
    .parse({ campaignId, creatorProfileId, message });
  const { data, error } = await supabase.rpc("invite_creator", {
    target_campaign_id: parsed.campaignId,
    target_creator_profile_id: parsed.creatorProfileId,
    invitation_message: parsed.message,
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function respondToInvitation(invitationId: string, status: "accepted" | "declined") {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("respond_to_invitation", {
    target_invitation_id: z.string().uuid().parse(invitationId),
    next_status: status,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function reviewApplication(
  applicationId: string,
  status: "shortlisted" | "accepted" | "rejected",
) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("review_application", {
    target_application_id: z.string().uuid().parse(applicationId),
    next_status: status,
  });
  if (error) throw new Error(error.message);
  return data;
}
