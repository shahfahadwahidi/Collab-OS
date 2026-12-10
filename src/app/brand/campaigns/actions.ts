"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { changeCampaignStatus, createCampaign, publishCampaign, saveCampaignDraft } from "@/lib/campaigns";

const formSchema = z.object({ name: z.string().trim().min(3).max(160), brief: z.string().trim().min(30).max(10000), budgetMax: z.coerce.number().positive(), applicationDeadline: z.string().min(1) });
export async function createDraftAction(formData: FormData) { try { const data = formSchema.parse(Object.fromEntries(formData)); const campaign = await createCampaign({ ...data, currency: "USD", applicationDeadline: new Date(data.applicationDeadline).toISOString() }); revalidatePath("/brand/campaigns"); return { ok: true, id: campaign.id }; } catch (error) { return { error: error instanceof Error ? error.message : "Could not save campaign draft." }; } }
export async function publishAction(formData: FormData) { try { await publishCampaign(z.string().uuid().parse(formData.get("campaignId"))); revalidatePath("/brand/campaigns"); return { ok: true }; } catch (error) { return { error: error instanceof Error ? error.message : "Could not publish campaign." }; } }
export async function pauseAction(formData: FormData) { try { await changeCampaignStatus(z.string().uuid().parse(formData.get("campaignId")), "in_review"); revalidatePath("/brand/campaigns"); return { ok: true }; } catch (error) { return { error: error instanceof Error ? error.message : "Could not update campaign." }; } }
