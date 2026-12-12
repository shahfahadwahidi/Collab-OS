"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const brandSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  companyName: z.string().trim().min(1).max(160),
  industry: z.string().trim().max(120).optional(),
  companySize: z.string().trim().max(80).optional(),
  location: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(2000).optional(),
  websiteUrl: z.union([z.literal(""), z.string().url()]).optional(),
});
export async function updateBrandProfileAction(formData: FormData): Promise<void> {
  const parsed = brandSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/brand/profile?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Check your brand details.")}`,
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
      website_url: data.websiteUrl || null,
    })
    .eq("id", auth.user.id);
  if (profileError) redirect(`/brand/profile?error=${encodeURIComponent(profileError.message)}`);
  const { error: brandError } = await supabase
    .from("brands")
    .update({
      company_name: data.companyName,
      industry: data.industry || null,
      company_size: data.companySize || null,
    })
    .eq("profile_id", auth.user.id);
  if (brandError) redirect(`/brand/profile?error=${encodeURIComponent(brandError.message)}`);
  revalidatePath("/brand");
  revalidatePath("/brand/profile");
  redirect("/brand/profile?saved=1");
}
