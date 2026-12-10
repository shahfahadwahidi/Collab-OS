"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { applyToCampaign } from "@/lib/campaigns";
export async function applyAction(formData: FormData) { try { await applyToCampaign(z.string().uuid().parse(formData.get("campaignId")), z.string().parse(formData.get("pitch")), z.coerce.number().nonnegative().parse(formData.get("proposedRate"))); revalidatePath("/creator/applications"); return { ok: true }; } catch (error) { return { error: error instanceof Error ? error.message : "Could not submit application." }; } }
