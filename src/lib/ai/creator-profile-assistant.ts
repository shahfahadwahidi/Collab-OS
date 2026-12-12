import {
  creatorProfileAssistantInputSchema,
  creatorProfileAssistantJsonSchema,
  creatorProfileAssistantResponseSchema,
} from "@/lib/ai/schemas";
import { generateStructured } from "@/lib/ai/openai";

export async function improveCreatorProfile(input: unknown) {
  const data = creatorProfileAssistantInputSchema.parse(input);
  return generateStructured({
    prompt: `You help a creator improve profile copy or a campaign proposal. Use only the provided creator context. Do not invent followers, engagement, clients, results, demographics, or credentials. Any claims that need evidence must go in claimsToVerify. Keep the creator's voice specific and credible.\n\nCreator context:\n${data.profileContext}\n\nRequest:\n${data.request}`,
    schemaName: "collabos_creator_profile_assistant",
    schema: creatorProfileAssistantJsonSchema,
    output: creatorProfileAssistantResponseSchema,
  });
}
