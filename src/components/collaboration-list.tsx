import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";

export async function CollaborationList({ role }: { role: "brand" | "creator" }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data: agreements } = auth.user
    ? await supabase
        .from("agreements")
        .select("id,campaign_id,creator_profile_id,status,created_at,agreement_summary")
        .order("created_at", { ascending: false })
    : { data: [] };
  const campaignIds = agreements?.map((agreement) => agreement.campaign_id) ?? [];
  const creatorIds = agreements?.map((agreement) => agreement.creator_profile_id) ?? [];
  const [{ data: campaigns }, { data: creators }] = await Promise.all([
    campaignIds.length
      ? supabase.from("campaigns").select("id,name").in("id", campaignIds)
      : Promise.resolve({ data: [] }),
    creatorIds.length
      ? supabase.from("creator_profiles").select("id,profile_id,niche").in("id", creatorIds)
      : Promise.resolve({ data: [] }),
  ]);
  const profileIds = creators?.map((creator) => creator.profile_id) ?? [];
  const { data: profiles } = profileIds.length
    ? await supabase.from("profiles").select("id,display_name").in("id", profileIds)
    : { data: [] };
  const campaignMap = new Map((campaigns ?? []).map((campaign) => [campaign.id, campaign.name]));
  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile.display_name]));
  const creatorMap = new Map(
    (creators ?? []).map((creator) => [
      creator.id,
      profileMap.get(creator.profile_id) ?? "Creator",
    ]),
  );
  return (
    <div>
      <PageHeader
        title="Collaborations"
        description="Keep offers, agreements, messages, and deliverables in one workspace."
      />
      <div className="mt-8 space-y-3">
        {!agreements?.length ? (
          <div className="rounded-2xl border border-dashed p-10 text-sm text-muted">
            No collaborations yet. Accepted offers will appear here.
          </div>
        ) : (
          agreements.map((agreement) => (
            <Link
              key={agreement.id}
              href={`/collaborations/${agreement.id}`}
              className="block rounded-2xl border bg-white p-5 shadow-panel transition hover:-translate-y-0.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold">
                    {campaignMap.get(agreement.campaign_id) ?? "Campaign"}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {role === "brand"
                      ? creatorMap.get(agreement.creator_profile_id)
                      : "Brand collaboration"}
                  </p>
                </div>
                <StatusPill status={agreement.status} />
              </div>
              <p className="mt-4 line-clamp-2 text-sm text-muted">
                {agreement.agreement_summary ?? "Open workspace to review terms and next steps."}
              </p>
              <p className="mt-4 text-xs text-violet-deep">Open workspace →</p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
