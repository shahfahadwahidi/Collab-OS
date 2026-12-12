"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const credentials = z.object({ email: z.string().email(), password: z.string().min(8).max(72) });
const onboarding = z.object({
  displayName: z.string().trim().min(1).max(120),
  accountType: z.enum(["brand", "creator"]),
  companyName: z.string().trim().max(160).optional(),
  niche: z.string().trim().max(160).optional(),
});

export async function signUp(input: unknown) {
  const parsed = credentials
    .extend({
      displayName: z.string().trim().min(1).max(120),
      accountType: z.enum(["brand", "creator"]),
    })
    .safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your account details." };
  }
  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        onboarding_display_name: data.displayName,
        onboarding_account_type: data.accountType,
      },
    },
  });
  if (error) return { error: error.message };
  return { ok: true };
}
export async function signIn(input: unknown) {
  const parsed = credentials.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please enter a valid email and password." };
  }
  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(data);
  if (error) return { error: error.message };
  const { data: profile } = await supabase
    .from("profiles")
    .select("account_type")
    .eq("id", (await supabase.auth.getUser()).data.user?.id ?? "")
    .maybeSingle();
  redirect(
    profile?.account_type === "creator"
      ? "/creator"
      : profile?.account_type === "brand"
        ? "/brand"
        : "/onboarding",
  );
}

export async function signInFormAction(formData: FormData): Promise<void> {
  const result = await signIn({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (result?.error) {
    redirect(`/login?error=${encodeURIComponent(result.error)}`);
  }
}

export async function signUpFormAction(formData: FormData): Promise<void> {
  const result = await signUp({
    email: formData.get("email"),
    password: formData.get("password"),
    displayName: formData.get("displayName"),
    accountType: formData.get("accountType"),
  });
  if (result.error) {
    redirect(`/register?error=${encodeURIComponent(result.error)}`);
  }
  redirect("/login?registered=1");
}

export async function completeOnboardingFormAction(formData: FormData): Promise<void> {
  const result = await completeOnboarding({
    displayName: formData.get("displayName"),
    accountType: formData.get("accountType"),
    companyName: formData.get("companyName"),
    niche: formData.get("niche"),
  });
  if (result?.error) {
    redirect(`/onboarding?error=${encodeURIComponent(result.error)}`);
  }
}
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function requestPasswordReset(formData: FormData): Promise<void> {
  const parsed = z.string().email().safeParse(formData.get("email"));
  if (!parsed.success) {
    redirect(`/forgot-password?error=${encodeURIComponent("Enter a valid email address.")}`);
  }
  const email = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback?next=/update-password`,
  });
  if (error) {
    redirect(`/forgot-password?error=${encodeURIComponent(error.message)}`);
  }
  redirect("/login?reset=sent");
}

export async function updatePassword(formData: FormData): Promise<void> {
  const parsed = credentials.shape.password.safeParse(formData.get("password"));
  if (!parsed.success) {
    redirect(
      `/update-password?error=${encodeURIComponent("Password must be at least 8 characters.")}`,
    );
  }
  const password = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    redirect(`/update-password?error=${encodeURIComponent(error.message)}`);
  }
  redirect("/login?reset=complete");
}
export async function completeOnboarding(input: unknown) {
  const parsed = onboarding.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please complete the required fields." };
  }
  const data = parsed.data;
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { error: "You must be signed in." };
  const { error } = await supabase.rpc("complete_onboarding", {
    input_display_name: data.displayName,
    input_account_type: data.accountType,
    ...(data.companyName ? { input_company_name: data.companyName } : {}),
    ...(data.niche ? { input_niche: data.niche } : {}),
  });
  if (error) return { error: error.message };
  redirect(data.accountType === "brand" ? "/brand" : "/creator");
}
