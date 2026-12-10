import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export const selfReportedIndicatorSchema = z.object({
  indicatorType: z.enum(["identity", "business", "audience_metrics", "payment_completion", "feedback"]),
  valueNumeric: z.number().finite().optional(),
  valueText: z.string().trim().max(1000).optional(),
  evidenceReference: z.string().trim().max(1000).optional(),
  isPublic: z.boolean().default(false),
}).refine((value) => value.valueNumeric !== undefined || Boolean(value.valueText), "A trust indicator needs a value");

export async function addSelfReportedIndicator(input: unknown) { const data = selfReportedIndicatorSchema.parse(input); const supabase = await createClient(); const { data: user } = await supabase.auth.getUser(); if (!user.user) throw new Error("Authentication required"); const { data: indicator, error } = await supabase.from("profile_trust_indicators").insert({ profile_id: user.user.id, indicator_type: data.indicatorType, value_numeric: data.valueNumeric, value_text: data.valueText, evidence_reference: data.evidenceReference, is_public: data.isPublic, source: "self_reported" }).select().single(); if (error) throw new Error(error.message); return indicator; }

export async function getCreatorTrustSummary(creatorProfileId: string) { const supabase = await createClient(); const parsedId = z.string().uuid().parse(creatorProfileId); const { data, error } = await supabase.from("creator_trust_summaries").select("*").eq("creator_profile_id", parsedId).maybeSingle(); if (error) throw new Error(error.message); return data; }
