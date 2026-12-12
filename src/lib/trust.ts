import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const uuid = z.string().uuid();

export const selfReportedIndicatorSchema = z
  .object({
    indicatorType: z.enum([
      "identity",
      "business",
      "audience_metrics",
      "payment_completion",
      "feedback",
    ]),
    valueNumeric: z.number().finite().optional(),
    valueText: z.string().trim().max(1000).optional(),
    evidenceReference: z.string().trim().max(1000).optional(),
    isPublic: z.boolean().default(false),
  })
  .refine(
    (value) => value.valueNumeric !== undefined || Boolean(value.valueText),
    "A trust indicator needs a value",
  );

export async function addSelfReportedIndicator(input: unknown) {
  const data = selfReportedIndicatorSchema.parse(input);
  const supabase = await createClient();
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) throw new Error("Authentication required");
  const { data: indicator, error } = await supabase
    .from("profile_trust_indicators")
    .insert({
      profile_id: user.user.id,
      indicator_type: data.indicatorType,
      value_numeric: data.valueNumeric,
      value_text: data.valueText,
      evidence_reference: data.evidenceReference,
      is_public: data.isPublic,
      source: "self_reported",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return indicator;
}

export async function getCreatorTrustSummary(creatorProfileId: string) {
  const supabase = await createClient();
  const parsedId = z.string().uuid().parse(creatorProfileId);
  const { data, error } = await supabase
    .from("creator_trust_summaries")
    .select("*")
    .eq("creator_profile_id", parsedId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function getPublicTrustIndicators(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profile_trust_indicators")
    .select("id,indicator_type,value_numeric,value_text,source,evidence_reference,verified_at")
    .eq("profile_id", z.string().uuid().parse(profileId))
    .eq("is_public", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function fileReport(input: unknown) {
  const data = z
    .object({
      targetProfileId: uuid.optional(),
      targetCampaignId: uuid.optional(),
      targetDeliverableId: uuid.optional(),
      category: z.enum([
        "fraud",
        "harassment",
        "misrepresentation",
        "copyright",
        "unsafe_content",
        "payment",
        "other",
      ]),
      description: z.string().trim().min(10).max(5000),
    })
    .refine(
      (value) => value.targetProfileId || value.targetCampaignId || value.targetDeliverableId,
      "A report target is required",
    )
    .parse(input);
  const supabase = await createClient();
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) throw new Error("Authentication required");
  const { data: report, error } = await supabase
    .from("reports")
    .insert({
      reporter_id: user.user.id,
      target_profile_id: data.targetProfileId,
      target_campaign_id: data.targetCampaignId,
      target_deliverable_id: data.targetDeliverableId,
      category: data.category,
      description: data.description,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return report;
}

export async function openDispute(input: unknown) {
  const data = z
    .object({
      campaignId: uuid,
      subject: z.string().trim().min(3).max(200),
      description: z.string().trim().min(10).max(5000),
    })
    .parse(input);
  const supabase = await createClient();
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) throw new Error("Authentication required");
  const { data: dispute, error } = await supabase
    .from("disputes")
    .insert({
      campaign_id: data.campaignId,
      opened_by: user.user.id,
      subject: data.subject,
      description: data.description,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return dispute;
}
