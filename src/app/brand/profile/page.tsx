import { CircleCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AuthSubmit } from "@/components/auth-form";
import { updateBrandProfileAction } from "./actions";

export default async function BrandProfilePage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; saved?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const [{ data: profile }, { data: brand }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name,location,bio,website_url")
      .eq("id", auth.user?.id ?? "")
      .maybeSingle(),
    supabase
      .from("brands")
      .select("company_name,industry,company_size")
      .eq("profile_id", auth.user?.id ?? "")
      .maybeSingle(),
  ]);
  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="Brand workspace"
        title="Brand profile"
        description="Keep your company context current so creators can understand who is behind each brief."
      />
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
        action={updateBrandProfileAction}
        className="mt-8 space-y-6 rounded-xl border border-line bg-white p-5 shadow-panel sm:p-8"
      >
        <div>
          <h2 className="font-semibold">Company details</h2>
          <p className="mt-1 text-sm text-muted">
            Use the minimum context needed to make your collaborations legible.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Workspace name
            <Input
              className="mt-2"
              name="displayName"
              defaultValue={profile?.display_name ?? ""}
              required
            />
          </label>
          <label className="text-sm font-medium">
            Company name
            <Input
              className="mt-2"
              name="companyName"
              defaultValue={brand?.company_name ?? ""}
              required
            />
          </label>
          <label className="text-sm font-medium">
            Industry
            <Input
              className="mt-2"
              name="industry"
              defaultValue={brand?.industry ?? ""}
              placeholder="Consumer goods"
            />
          </label>
          <label className="text-sm font-medium">
            Company size
            <Input
              className="mt-2"
              name="companySize"
              defaultValue={brand?.company_size ?? ""}
              placeholder="11–50"
            />
          </label>
          <label className="text-sm font-medium">
            Location
            <Input
              className="mt-2"
              name="location"
              defaultValue={profile?.location ?? ""}
              placeholder="New York, US"
            />
          </label>
          <label className="text-sm font-medium">
            Website
            <Input
              className="mt-2"
              name="websiteUrl"
              type="url"
              defaultValue={profile?.website_url ?? ""}
              placeholder="https://yourcompany.com"
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          About the company
          <Textarea
            className="mt-2"
            name="bio"
            defaultValue={profile?.bio ?? ""}
            placeholder="What should creators understand about your work and values?"
            maxLength={2000}
          />
        </label>
        <div className="flex justify-end border-t border-line pt-5">
          <AuthSubmit pendingLabel="Saving profile…">Save profile</AuthSubmit>
        </div>
      </form>
    </div>
  );
}
