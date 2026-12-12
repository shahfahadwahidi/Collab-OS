"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  changeCampaignStatus,
  createCampaign,
  inviteCreator,
  publishCampaign,
  reviewApplication,
  saveCampaignDraft,
} from "@/lib/campaigns";
import { generateCampaignWithAI } from "@/lib/ai/actions";

const formSchema = z.object({
  name: z.string().trim().min(3).max(160),
  brief: z.string().trim().min(30).max(10000),
  budgetMax: z.coerce.number().positive(),
  budgetMin: z.coerce.number().nonnegative().optional(),
  applicationDeadline: z.string().min(1),
  campaignStart: z.string().optional(),
  campaignEnd: z.string().optional(),
  niches: z.string().min(1),
  platforms: z.string().min(1),
  locations: z.string().optional(),
  contentFormats: z.string().min(1),
});
function list(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
function campaignPayload(data: z.infer<typeof formSchema>) {
  return {
    name: data.name,
    brief: data.brief,
    budgetMin: data.budgetMin,
    budgetMax: data.budgetMax,
    currency: "USD",
    applicationDeadline: new Date(data.applicationDeadline).toISOString(),
    campaignStart: data.campaignStart ? new Date(data.campaignStart).toISOString() : undefined,
    campaignEnd: data.campaignEnd ? new Date(data.campaignEnd).toISOString() : undefined,
  };
}
function eligibilityPayload(data: z.infer<typeof formSchema>) {
  return {
    niches: list(data.niches),
    platforms: list(data.platforms) as Array<"instagram" | "youtube" | "tiktok" | "x" | "other">,
    locations: list(data.locations),
    contentFormats: list(data.contentFormats),
  };
}
export async function createDraftAction(formData: FormData): Promise<void> {
  try {
    const data = formSchema.parse(Object.fromEntries(formData));
    await createCampaign(campaignPayload(data), eligibilityPayload(data));
    revalidatePath("/brand/campaigns");
    return;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Could not save campaign draft.");
  }
}
export async function updateDraftAction(formData: FormData): Promise<void> {
  try {
    const data = formSchema.parse(Object.fromEntries(formData));
    await saveCampaignDraft(
      String(formData.get("campaignId")),
      campaignPayload(data),
      eligibilityPayload(data),
    );
    revalidatePath("/brand/campaigns");
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Could not update campaign draft.");
  }
}
export async function publishAction(formData: FormData): Promise<void> {
  try {
    await publishCampaign(z.string().uuid().parse(formData.get("campaignId")));
    revalidatePath("/brand/campaigns");
    return;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Could not publish campaign.");
  }
}
export async function pauseAction(formData: FormData): Promise<void> {
  try {
    await changeCampaignStatus(z.string().uuid().parse(formData.get("campaignId")), "in_review");
    revalidatePath("/brand/campaigns");
    return;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Could not update campaign.");
  }
}
export async function closeAction(formData: FormData): Promise<void> {
  await changeCampaignStatus(z.string().uuid().parse(formData.get("campaignId")), "archived");
  revalidatePath("/brand/campaigns");
}
export async function reviewApplicationAction(formData: FormData): Promise<void> {
  await reviewApplication(
    z.string().uuid().parse(formData.get("applicationId")),
    z.enum(["shortlisted", "accepted", "rejected"]).parse(formData.get("status")),
  );
  revalidatePath("/brand/applications");
}
export async function inviteCreatorAction(formData: FormData): Promise<void> {
  await inviteCreator(
    z.string().uuid().parse(formData.get("campaignId")),
    z.string().uuid().parse(formData.get("creatorProfileId")),
    z
      .string()
      .trim()
      .max(2000)
      .parse(formData.get("message") ?? ""),
  );
  revalidatePath("/brand/applications");
}

export async function generateCampaignDraftAction(input: unknown) {
  return generateCampaignWithAI(input);
}

export async function saveGeneratedCampaignAction(input: unknown, eligibility: unknown) {
  const { saveAiCampaignDraft } = await import("@/lib/campaigns");
  return saveAiCampaignDraft(input, eligibility);
}

export async function approveGeneratedCampaignAction(campaignId: string) {
  const { approveAiCampaign } = await import("@/lib/campaigns");
  await approveAiCampaign(campaignId);
  revalidatePath("/brand/campaigns");
}
