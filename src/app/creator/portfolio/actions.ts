"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const itemSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1000).optional(),
  externalUrl: z
    .string()
    .url()
    .refine((value) => value.startsWith("https://"), "Use a secure https link."),
});
async function getCreatorProfile() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");
  const { data: creator } = await supabase
    .from("creator_profiles")
    .select("id")
    .eq("profile_id", auth.user.id)
    .maybeSingle();
  if (!creator) redirect("/creator/portfolio?error=Complete your creator profile first.");
  return { supabase, creatorId: creator.id };
}
export async function addPortfolioItemAction(formData: FormData): Promise<void> {
  const parsed = itemSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/creator/portfolio?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Check the portfolio item.")}`,
    );
  const { supabase, creatorId } = await getCreatorProfile();
  const data = parsed.data;
  const { data: last } = await supabase
    .from("creator_portfolio_items")
    .select("sort_order")
    .eq("creator_profile_id", creatorId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("creator_portfolio_items").insert({
    creator_profile_id: creatorId,
    title: data.title,
    description: data.description || null,
    media_path: data.externalUrl,
    external_url: data.externalUrl,
    media_type: "link",
    sort_order: (last?.sort_order ?? -1) + 1,
  });
  if (error) redirect(`/creator/portfolio?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/creator/portfolio");
  redirect("/creator/portfolio?saved=1");
}
export async function deletePortfolioItemAction(formData: FormData): Promise<void> {
  const id = z.string().uuid().safeParse(formData.get("itemId"));
  if (!id.success) redirect("/creator/portfolio?error=Invalid portfolio item.");
  const { supabase } = await getCreatorProfile();
  const { error } = await supabase.from("creator_portfolio_items").delete().eq("id", id.data);
  if (error) redirect(`/creator/portfolio?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/creator/portfolio");
  redirect("/creator/portfolio?saved=deleted");
}
