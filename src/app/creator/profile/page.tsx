import Link from "next/link";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { updateCreatorProfileAction } from "./actions";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AuthSubmit } from "@/components/auth-form";
import { CreatorProfileAssistant } from "@/components/ai-assistant";

export default async function CreatorProfilePage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; saved?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const [{ data: profile }, { data: creator }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name,location,bio")
      .eq("id", auth.user?.id ?? "")
      .maybeSingle(),
    supabase
      .from("creator_profiles")
      .select("niche,audience_summary,base_rate")
      .eq("profile_id", auth.user?.id ?? "")
      .maybeSingle(),
  ]);
  return (
    <div>
      <Link
        href="/creator"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Back to overview
      </Link>
      <div className="mt-6">
        <PageHeader
          eyebrow="Creator workspace"
          title="Creator profile"
          description="Give brands the context they need to evaluate your point of view and fit."
        />
      </div>
      {params?.error && (
        <p
          role="alert"
          className="mt-6 rounded-md border border-danger/20 bg-danger-soft p-3 text-sm text-danger"
        >
          {params.error}
        </p>
      )}
      {params?.saved && (
        <p
          role="status"
          className="mt-6 inline-flex items-center gap-2 rounded-md border border-success/20 bg-success-soft px-3 py-2 text-sm text-success"
        >
          <CircleCheck className="size-4" /> Profile saved.
        </p>
      )}
      <form
        action={updateCreatorProfileAction}
        className="mt-8 max-w-3xl space-y-6 rounded-xl border border-line bg-white p-5 shadow-panel sm:p-8"
      >
        <div>
          <h2 className="font-semibold">Profile basics</h2>
          <p className="mt-1 text-sm text-muted">
            Only the fields below are used to shape your public creator profile.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Display name
            <Input
              className="mt-2"
              name="displayName"
              defaultValue={profile?.display_name ?? ""}
              required
            />
          </label>
          <label className="text-sm font-medium">
            Location
            <Input
              className="mt-2"
              name="location"
              defaultValue={profile?.location ?? ""}
              placeholder="Los Angeles, US"
            />
          </label>
          <label className="text-sm font-medium">
            Primary niche
            <Input
              className="mt-2"
              name="niche"
              defaultValue={creator?.niche ?? ""}
              placeholder="Beauty and skincare"
              required
            />
          </label>
          <label className="text-sm font-medium">
            Base rate <span className="font-normal text-muted">(optional)</span>
            <Input
              className="mt-2"
              name="baseRate"
              type="number"
              min="0"
              step="0.01"
              defaultValue={creator?.base_rate ?? ""}
              placeholder="1200"
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Bio
          <Textarea
            className="mt-2"
            name="bio"
            defaultValue={profile?.bio ?? ""}
            placeholder="What do you make, and what should a brand understand about your point of view?"
            maxLength={2000}
          />
        </label>
        <label className="block text-sm font-medium">
          Audience context <span className="font-normal text-muted">(self-reported)</span>
          <Textarea
            className="mt-2"
            name="audienceSummary"
            defaultValue={creator?.audience_summary ?? ""}
            placeholder="Describe audience location, interests, or context you can substantiate."
            maxLength={1000}
          />
        </label>
        <div className="flex justify-end border-t border-line pt-5">
          <AuthSubmit pendingLabel="Saving profile…">Save profile</AuthSubmit>
        </div>
      </form>
      <CreatorProfileAssistant
        context={`Creator profile for ${profile?.display_name ?? "the creator"}. Existing niche: ${creator?.niche ?? "not set"}. Audience metrics are not independently verified. Do not invent followers, engagement, clients, or results.`}
      />
    </div>
  );
}
