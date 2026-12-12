"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  location: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(2000).optional(),
  niche: z.string().trim().min(1).max(160),
  audienceSummary: z.string().trim().max(1000).optional(),
  baseRate: z.coerce.number().nonnegative().optional(),
});

export async function updateCreatorProfileAction(formData: FormData): Promise<void> {
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/creator/profile?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Check your profile details.")}`,
    );
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");
  const data = parsed.data;
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      display_name: data.displayName,
      location: data.location || null,
      bio: data.bio || null,
    })
    .eq("id", auth.user.id);
  if (profileError) redirect(`/creator/profile?error=${encodeURIComponent(profileError.message)}`);
  const { error: creatorError } = await supabase
    .from("creator_profiles")
    .update({
      niche: data.niche,
      audience_summary: data.audienceSummary || null,
      base_rate: data.baseRate ?? null,
    })
    .eq("profile_id", auth.user.id);
  if (creatorError) redirect(`/creator/profile?error=${encodeURIComponent(creatorError.message)}`);
  revalidatePath("/creator");
  revalidatePath("/creator/profile");
  redirect("/creator/profile?saved=1");
}
