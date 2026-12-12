import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

const uuid = z.string().uuid();
export const offerSchema = z.object({
  campaignId: uuid,
  creatorProfileId: uuid,
  amount: z.number().nonnegative(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  terms: z.record(z.unknown()),
  priorOfferId: uuid.nullable().optional(),
});
export async function sendOffer(input: unknown) {
  const data = offerSchema.parse(input);
  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("send_collaboration_offer", {
    target_campaign_id: data.campaignId,
    target_creator_profile_id: data.creatorProfileId,
    offer_amount: data.amount,
    offer_currency: data.currency,
    offer_terms: data.terms as Json,
    ...(data.priorOfferId ? { prior_offer_id: data.priorOfferId } : {}),
  });
  if (error) throw new Error(error.message);
  return result;
}
export async function respondToOffer(input: unknown) {
  const data = z
    .object({
      offerId: uuid,
      status: z.enum(["accepted", "declined", "countered"]),
      counterAmount: z.number().nonnegative().nullable().optional(),
      counterCurrency: z
        .string()
        .regex(/^[A-Z]{3}$/)
        .nullable()
        .optional(),
      counterTerms: z.record(z.unknown()).nullable().optional(),
    })
    .parse(input);
  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("respond_to_offer", {
    target_offer_id: data.offerId,
    next_status: data.status,
    ...(data.counterAmount !== null && data.counterAmount !== undefined
      ? { counter_amount: data.counterAmount }
      : {}),
    ...(data.counterCurrency ? { counter_currency: data.counterCurrency } : {}),
    ...(data.counterTerms ? { counter_terms: data.counterTerms as Json } : {}),
  });
  if (error) throw new Error(error.message);
  return result;
}
export async function acceptAgreement(agreementId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_agreement", {
    target_agreement_id: uuid.parse(agreementId),
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function sendMessage(agreementId: string, body: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("send_collaboration_message", {
    target_agreement_id: uuid.parse(agreementId),
    message_body: z.string().trim().min(1).max(5000).parse(body),
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function markMessageRead(messageId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("mark_message_read", {
    target_message_id: uuid.parse(messageId),
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function submitDeliverable(input: unknown) {
  const data = z
    .object({
      agreementId: uuid,
      title: z.string().trim().min(1).max(160),
      description: z.string().trim().max(5000),
      mediaPath: z.string().trim().min(1).max(1000),
      notes: z.string().trim().max(5000),
      dueAt: z.string().datetime(),
      deliverableId: uuid.optional(),
    })
    .parse(input);
  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("submit_deliverable", {
    target_agreement_id: data.agreementId,
    deliverable_title: data.title,
    deliverable_description: data.description,
    deliverable_media_path: data.mediaPath,
    deliverable_notes: data.notes,
    deliverable_due_at: data.dueAt,
    ...(data.deliverableId ? { target_deliverable_id: data.deliverableId } : {}),
  });
  if (error) throw new Error(error.message);
  return result;
}
export async function reviewDeliverable(
  deliverableId: string,
  status: "approved" | "changes_requested" | "rejected",
  feedback: string,
) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("review_deliverable", {
    target_deliverable_id: uuid.parse(deliverableId),
    review_status: status,
    review_feedback: z.string().trim().max(5000).parse(feedback),
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function submitCollaborationReview(
  campaignId: string,
  revieweeId: string,
  rating: number,
  body: string,
) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_collaboration_review", {
    target_campaign_id: uuid.parse(campaignId),
    target_reviewee_id: uuid.parse(revieweeId),
    review_rating: z.number().int().min(1).max(5).parse(rating),
    review_body: z.string().trim().max(5000).parse(body),
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function proposeAgreementAmendment(
  agreementId: string,
  terms: Record<string, unknown>,
  summary: string,
) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("propose_agreement_amendment", {
    target_agreement_id: uuid.parse(agreementId),
    amendment_terms: terms as Json,
    amendment_summary: z.string().trim().min(1).max(10000).parse(summary),
  });
  if (error) throw new Error(error.message);
  return data;
}
export async function respondToAgreementAmendment(amendmentId: string, accept: boolean) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("respond_to_agreement_amendment", {
    target_amendment_id: uuid.parse(amendmentId),
    accept_amendment: accept,
  });
  if (error) throw new Error(error.message);
  return data;
}
