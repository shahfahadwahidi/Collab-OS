import {
  campaignDraftSchema,
  campaignDraftJsonSchema,
  campaignGeneratorInputSchema,
} from "@/lib/ai/schemas";
import { generateStructured } from "@/lib/ai/openai";

export async function generateCampaignDraft(input: unknown) {
  const data = campaignGeneratorInputSchema.parse(input);
  const prompt = `You are a campaign planning assistant for a brand/creator collaboration platform. Create a useful first draft from the brief below. Do not invent audience metrics, creator performance, market research, prices, or factual claims. If information is missing, make a clearly labeled planning assumption in assumptionsToReview. Budget is a planning suggestion, not a quote. Return only the requested JSON.\n\nBrand context: ${data.brandContext ?? "Not provided"}\nCampaign brief: ${data.brief}`;
  const draft = await generateStructured({
    prompt,
    schemaName: "collabos_campaign_draft",
    schema: campaignDraftJsonSchema,
    output: campaignDraftSchema,
  });
  return { ...draft, reviewRequired: true as const, generatedBy: "openai" as const };
}
