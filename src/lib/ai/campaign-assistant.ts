import {
  campaignAssistantInputSchema,
  campaignAssistantJsonSchema,
  campaignAssistantResponseSchema,
} from "@/lib/ai/schemas";
import { generateStructured } from "@/lib/ai/openai";

export async function askCampaignAssistant(input: unknown) {
  const data = campaignAssistantInputSchema.parse(input);
  return generateStructured({
    prompt: `You are an assistant inside a brand campaign workspace. Use only the supplied campaign context. Never claim to have live social analytics, legal certainty, payment status, or actions you did not take. Say when information is missing. Give practical recommendations and mark whether the team should confirm.\n\nCampaign context:\n${data.campaignContext}\n\nQuestion:\n${data.question}`,
    schemaName: "collabos_campaign_assistant",
    schema: campaignAssistantJsonSchema,
    output: campaignAssistantResponseSchema,
  });
}
