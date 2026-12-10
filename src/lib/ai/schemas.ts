import { z } from "zod";

export const campaignGeneratorInputSchema = z.object({
  brief: z.string().trim().min(20).max(6000),
  brandContext: z.string().trim().max(2000).optional(),
});

export const campaignDraftSchema = z.object({
  title: z.string().min(3).max(160),
  description: z.string().min(30).max(5000),
  targetAudience: z.string().min(10).max(1000),
  creatorNicheRequirements: z.array(z.string().min(1).max(120)).min(1).max(12),
  deliverables: z.array(z.object({ type: z.string().min(1).max(100), quantity: z.number().int().positive().max(100), notes: z.string().max(500).optional() })).min(1).max(12),
  suggestedDurationDays: z.number().int().positive().max(365),
  suggestedBudget: z.object({ min: z.number().nonnegative(), max: z.number().positive(), currency: z.string().regex(/^[A-Z]{3}$/) }),
  keywords: z.array(z.string().min(1).max(80)).min(3).max(20),
  assumptionsToReview: z.array(z.string().min(1).max(300)).max(10),
});

export const campaignAssistantInputSchema = z.object({ question: z.string().trim().min(3).max(2000), campaignContext: z.string().trim().min(1).max(12000) });
export const campaignAssistantResponseSchema = z.object({ answer: z.string().min(1).max(4000), recommendations: z.array(z.string().max(500)).max(8), missingInformation: z.array(z.string().max(300)).max(8), shouldConfirmWithTeam: z.boolean() });

export const creatorProfileAssistantInputSchema = z.object({ request: z.string().trim().min(3).max(2000), profileContext: z.string().trim().min(1).max(10000) });
export const creatorProfileAssistantResponseSchema = z.object({ suggestedBio: z.string().max(1200).optional(), suggestedProposal: z.string().max(3000).optional(), improvements: z.array(z.object({ area: z.string().max(100), suggestion: z.string().max(500), reason: z.string().max(500) })).max(10), claimsToVerify: z.array(z.string().max(300)).max(10) });

export const campaignDraftJsonSchema = { type: "OBJECT", properties: { title: { type: "STRING" }, description: { type: "STRING" }, targetAudience: { type: "STRING" }, creatorNicheRequirements: { type: "ARRAY", items: { type: "STRING" } }, deliverables: { type: "ARRAY", items: { type: "OBJECT", properties: { type: { type: "STRING" }, quantity: { type: "INTEGER" }, notes: { type: "STRING", nullable: true } }, required: ["type", "quantity"] } }, suggestedDurationDays: { type: "INTEGER" }, suggestedBudget: { type: "OBJECT", properties: { min: { type: "NUMBER" }, max: { type: "NUMBER" }, currency: { type: "STRING" } }, required: ["min", "max", "currency"] }, keywords: { type: "ARRAY", items: { type: "STRING" } }, assumptionsToReview: { type: "ARRAY", items: { type: "STRING" } } }, required: ["title", "description", "targetAudience", "creatorNicheRequirements", "deliverables", "suggestedDurationDays", "suggestedBudget", "keywords", "assumptionsToReview"] } as const;

export const campaignAssistantJsonSchema = { type: "OBJECT", properties: { answer: { type: "STRING" }, recommendations: { type: "ARRAY", items: { type: "STRING" } }, missingInformation: { type: "ARRAY", items: { type: "STRING" } }, shouldConfirmWithTeam: { type: "BOOLEAN" } }, required: ["answer", "recommendations", "missingInformation", "shouldConfirmWithTeam"] } as const;
export const creatorProfileAssistantJsonSchema = { type: "OBJECT", properties: { suggestedBio: { type: "STRING", nullable: true }, suggestedProposal: { type: "STRING", nullable: true }, improvements: { type: "ARRAY", items: { type: "OBJECT", properties: { area: { type: "STRING" }, suggestion: { type: "STRING" }, reason: { type: "STRING" } }, required: ["area", "suggestion", "reason"] } }, claimsToVerify: { type: "ARRAY", items: { type: "STRING" } } }, required: ["improvements", "claimsToVerify"] } as const;
