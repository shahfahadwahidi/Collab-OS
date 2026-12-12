"use server";

import { z } from "zod";
import {
  markMessageRead,
  proposeAgreementAmendment,
  respondToAgreementAmendment,
  reviewDeliverable,
  submitCollaborationReview,
  sendMessage,
  submitDeliverable,
} from "@/lib/collaborations";
import { acceptAgreement, respondToOffer, sendOffer } from "@/lib/collaborations";

export async function sendCollaborationMessageAction(agreementId: string, body: string) {
  return sendMessage(agreementId, body);
}
export async function markMessageReadAction(messageId: string) {
  return markMessageRead(messageId);
}
export async function submitDeliverableAction(input: unknown) {
  return submitDeliverable(input);
}
export async function proposeAmendmentAction(
  agreementId: string,
  terms: Record<string, unknown>,
  summary: string,
) {
  return proposeAgreementAmendment(agreementId, terms, summary);
}
export async function respondAmendmentAction(amendmentId: string, accept: boolean) {
  return respondToAgreementAmendment(amendmentId, accept);
}
export async function reviewDeliverableAction(
  deliverableId: string,
  status: "approved" | "changes_requested" | "rejected",
  feedback: string,
) {
  return reviewDeliverable(deliverableId, status, feedback);
}
export async function respondToOfferAction(input: unknown) {
  return respondToOffer(input);
}
export async function sendOfferAction(input: unknown) {
  return sendOffer(input);
}
export async function sendOfferFormAction(formData: FormData): Promise<void> {
  await sendOffer({
    campaignId: z.string().uuid().parse(formData.get("campaignId")),
    creatorProfileId: z.string().uuid().parse(formData.get("creatorProfileId")),
    amount: z.coerce.number().nonnegative().parse(formData.get("amount")),
    currency: "USD",
    terms: {
      deliverables: z.string().trim().min(1).max(1000).parse(formData.get("deliverables")),
      deadline: z.string().trim().min(1).max(200).parse(formData.get("deadline")),
      revisions: z.string().trim().min(1).max(200).parse(formData.get("revisions")),
      usage_rights: z.string().trim().min(1).max(500).parse(formData.get("usageRights")),
    },
  });
}
export async function acceptAgreementAction(agreementId: string) {
  return acceptAgreement(agreementId);
}
export async function submitReviewAction(
  campaignId: string,
  revieweeId: string,
  rating: number,
  body: string,
) {
  return submitCollaborationReview(campaignId, revieweeId, rating, body);
}
