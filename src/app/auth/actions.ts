"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const credentials = z.object({ email: z.string().email(), password: z.string().min(8).max(72) });
const onboarding = z.object({ displayName: z.string().trim().min(1).max(120), accountType: z.enum(["brand", "creator"]), companyName: z.string().trim().max(160).optional(), niche: z.string().trim().max(160).optional() });

export async function signUp(input: unknown) { const data = credentials.extend({ displayName: z.string().trim().min(1).max(120), accountType: z.enum(["brand", "creator"]) }).parse(input); const supabase = await createClient(); const { error } = await supabase.auth.signUp({ email: data.email, password: data.password, options: { data: { onboarding_display_name: data.displayName, onboarding_account_type: data.accountType } } }); if (error) return { error: error.message }; return { ok: true }; }
export async function signIn(input: unknown) { const data = credentials.parse(input); const supabase = await createClient(); const { error } = await supabase.auth.signInWithPassword(data); if (error) return { error: error.message }; redirect("/brand"); }
export async function signOut() { const supabase = await createClient(); await supabase.auth.signOut(); redirect("/login"); }
export async function completeOnboarding(input: unknown) { const data = onboarding.parse(input); const supabase = await createClient(); const { data: userData } = await supabase.auth.getUser(); if (!userData.user) return { error: "You must be signed in." }; const { error } = await supabase.rpc("complete_onboarding", { input_display_name: data.displayName, input_account_type: data.accountType, input_company_name: data.companyName ?? null, input_niche: data.niche ?? null }); if (error) return { error: error.message }; redirect(data.accountType === "brand" ? "/brand" : "/creator"); }
