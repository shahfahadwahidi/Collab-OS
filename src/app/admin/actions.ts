"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Authentication required");
  if (data.user.app_metadata?.role !== "admin") throw new Error("Admin access required");
  return supabase;
}
export async function resolveReport(input: unknown) {
  const data = z
    .object({
      reportId: z.string().uuid(),
      status: z.enum(["resolved", "dismissed"]),
      resolution: z.string().trim().min(10).max(2000),
    })
    .parse(input);
  const supabase = await requireAdmin();
  const { data: result, error } = await supabase.rpc("admin_resolve_report", {
    target_report_id: data.reportId,
    next_status: data.status,
    resolution_text: data.resolution,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/reports");
  return result;
}
export async function moderateCampaign(input: unknown) {
  const data = z
    .object({
      campaignId: z.string().uuid(),
      status: z.enum(["active", "in_review", "completed", "archived"]),
      reason: z.string().trim().min(10).max(2000),
    })
    .parse(input);
  const supabase = await requireAdmin();
  const { data: result, error } = await supabase.rpc("admin_moderate_campaign", {
    target_campaign_id: data.campaignId,
    next_status: data.status,
    moderation_reason: data.reason,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/campaigns");
  return result;
}
export async function suspendAccount(input: unknown) {
  const data = z
    .object({
      profileId: z.string().uuid(),
      reason: z.string().trim().min(10).max(2000),
      evidence: z.string().trim().max(1000).optional(),
      endsAt: z.string().datetime().optional(),
    })
    .parse(input);
  const supabase = await requireAdmin();
  const { data: result, error } = await supabase.rpc("admin_suspend_account", {
    target_profile_id: data.profileId,
    suspension_reason: data.reason,
    ...(data.evidence ? { evidence: data.evidence } : {}),
    ...(data.endsAt ? { ends_at_value: data.endsAt } : {}),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/users");
  return result;
}
export async function resolveDispute(input: unknown) {
  const data = z
    .object({
      disputeId: z.string().uuid(),
      status: z.enum(["resolved", "dismissed"]),
      resolution: z.string().trim().min(10).max(2000),
    })
    .parse(input);
  const supabase = await requireAdmin();
  const { data: result, error } = await supabase.rpc("admin_resolve_dispute", {
    target_dispute_id: data.disputeId,
    next_status: data.status,
    resolution_text: data.resolution,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/reports");
  return result;
}
export async function verifyIndicator(input: unknown) {
  const data = z
    .object({
      profileId: z.string().uuid(),
      indicatorType: z.enum([
        "identity",
        "business",
        "audience_metrics",
        "payment_completion",
        "feedback",
      ]),
      value: z.string().trim().min(1).max(1000),
      evidence: z.string().trim().min(1).max(1000),
      isPublic: z.boolean(),
    })
    .parse(input);
  const supabase = await requireAdmin();
  const { data: result, error } = await supabase.rpc("admin_verify_indicator", {
    target_profile_id: data.profileId,
    target_indicator_type: data.indicatorType,
    text_value: data.value,
    evidence: data.evidence,
    make_public: data.isPublic,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/users");
  return result;
}
