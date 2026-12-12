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
  deliverables: z
    .array(
      z.object({
        type: z.string().min(1).max(100),
        quantity: z.number().int().positive().max(100),
        notes: z.string().max(500).optional(),
      }),
    )
    .min(1)
    .max(12),
  suggestedDurationDays: z.number().int().positive().max(365),
  suggestedBudget: z.object({
    min: z.number().nonnegative(),
    max: z.number().positive(),
    currency: z.string().regex(/^[A-Z]{3}$/),
  }),
  keywords: z.array(z.string().min(1).max(80)).min(3).max(20),
  assumptionsToReview: z.array(z.string().min(1).max(300)).max(10),
});

export const campaignAssistantInputSchema = z.object({
  question: z.string().trim().min(3).max(2000),
  campaignContext: z.string().trim().min(1).max(12000),
});
export const campaignAssistantResponseSchema = z.object({
  answer: z.string().min(1).max(4000),
  recommendations: z.array(z.string().max(500)).max(8),
  missingInformation: z.array(z.string().max(300)).max(8),
  shouldConfirmWithTeam: z.boolean(),
});

export const creatorProfileAssistantInputSchema = z.object({
  request: z.string().trim().min(3).max(2000),
  profileContext: z.string().trim().min(1).max(10000),
});
export const creatorProfileAssistantResponseSchema = z.object({
  suggestedBio: z.string().max(1200).optional(),
  suggestedProposal: z.string().max(3000).optional(),
  improvements: z
    .array(
      z.object({
        area: z.string().max(100),
        suggestion: z.string().max(500),
        reason: z.string().max(500),
      }),
    )
    .max(10),
  claimsToVerify: z.array(z.string().max(300)).max(10),
});

export const campaignDraftJsonSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    targetAudience: { type: "string" },
    creatorNicheRequirements: { type: "array", items: { type: "string" } },
    deliverables: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string" },
          quantity: { type: "integer" },
          notes: { type: ["string", "null"] },
        },
        required: ["type", "quantity", "notes"],
        additionalProperties: false,
      },
    },
    suggestedDurationDays: { type: "integer" },
    suggestedBudget: {
      type: "object",
      properties: {
        min: { type: "number" },
        max: { type: "number" },
        currency: { type: "string" },
      },
      required: ["min", "max", "currency"],
      additionalProperties: false,
    },
    keywords: { type: "array", items: { type: "string" } },
    assumptionsToReview: { type: "array", items: { type: "string" } },
  },
  required: [
    "title",
    "description",
    "targetAudience",
    "creatorNicheRequirements",
    "deliverables",
    "suggestedDurationDays",
    "suggestedBudget",
    "keywords",
    "assumptionsToReview",
  ],
  additionalProperties: false,
} as const;

export const campaignAssistantJsonSchema = {
  type: "object",
  properties: {
    answer: { type: "string" },
    recommendations: { type: "array", items: { type: "string" } },
    missingInformation: { type: "array", items: { type: "string" } },
    shouldConfirmWithTeam: { type: "boolean" },
  },
  required: ["answer", "recommendations", "missingInformation", "shouldConfirmWithTeam"],
  additionalProperties: false,
} as const;
export const creatorProfileAssistantJsonSchema = {
  type: "object",
  properties: {
    suggestedBio: { type: ["string", "null"] },
    suggestedProposal: { type: ["string", "null"] },
    improvements: {
      type: "array",
      items: {
        type: "object",
        properties: {
          area: { type: "string" },
          suggestion: { type: "string" },
          reason: { type: "string" },
        },
        required: ["area", "suggestion", "reason"],
        additionalProperties: false,
      },
    },
    claimsToVerify: { type: "array", items: { type: "string" } },
  },
  required: ["suggestedBio", "suggestedProposal", "improvements", "claimsToVerify"],
  additionalProperties: false,
} as const;
