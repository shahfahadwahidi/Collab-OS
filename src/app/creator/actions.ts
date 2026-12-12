"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { applyToCampaign, respondToInvitation, withdrawApplication } from "@/lib/campaigns";
export async function applyAction(formData: FormData): Promise<void> {
  try {
    await applyToCampaign(
      z.string().uuid().parse(formData.get("campaignId")),
      z.string().parse(formData.get("pitch")),
      z.coerce.number().nonnegative().parse(formData.get("proposedRate")),
    );
    revalidatePath("/creator/applications");
    return;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Could not submit application.");
  }
}
export async function withdrawAction(formData: FormData): Promise<void> {
  await withdrawApplication(z.string().uuid().parse(formData.get("applicationId")));
  revalidatePath("/creator/applications");
}
export async function respondInvitationAction(formData: FormData): Promise<void> {
  await respondToInvitation(
    z.string().uuid().parse(formData.get("invitationId")),
    z.enum(["accepted", "declined"]).parse(formData.get("status")),
  );
  revalidatePath("/creator/invitations");
}
