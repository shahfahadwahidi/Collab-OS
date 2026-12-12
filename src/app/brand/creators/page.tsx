import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { CreatorCard, type DiscoverableCreator } from "@/components/creator-card";
import { CreatorMatchResults } from "@/components/creator-match-results";
import { EmptyDashboardState } from "@/components/dashboard-primitives";

export default async function BrandCreatorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; platform?: string; location?: string; campaignId?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase();
  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id,display_name,location")
    .eq("account_type", "creator")
    .eq("is_public", true)
    .order("display_name");
  const profileIds = profiles?.map((profile) => profile.id) ?? [];
  const { data: creatorRows } = profileIds.length
    ? await supabase
        .from("creator_profiles")
        .select("id,profile_id,niche,follower_count,engagement_rate,is_available")
        .in("profile_id", profileIds)
        .eq("is_available", true)
    : { data: [] };
  const creatorIds = creatorRows?.map((creator) => creator.id) ?? [];
  const { data: socialRows } = creatorIds.length
    ? await supabase
        .from("creator_social_accounts")
        .select("creator_profile_id,platform")
        .in("creator_profile_id", creatorIds)
    : { data: [] };
  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
  const platformMap = new Map<string, string[]>();
  for (const social of socialRows ?? [])
    platformMap.set(social.creator_profile_id, [
      ...(platformMap.get(social.creator_profile_id) ?? []),
      social.platform,
    ]);
  const creators: DiscoverableCreator[] = (creatorRows ?? [])
    .map((creator) => {
      const profile = profileMap.get(creator.profile_id);
      return {
        id: creator.id,
        name: profile?.display_name ?? "Creator",
        niche: creator.niche,
        location: profile?.location ?? null,
        followerCount: creator.follower_count,
        engagementRate: creator.engagement_rate,
        platforms: platformMap.get(creator.id) ?? [],
      };
    })
    .filter((creator) =>
      [creator.name, creator.niche, creator.location ?? ""].some((value) =>
        value.toLowerCase().includes(query),
      ),
    )
    .filter(
      (creator) =>
        !params.location ||
        (creator.location ?? "").toLowerCase().includes(params.location.toLowerCase()),
    )
    .filter((creator) => !params.platform || creator.platforms.includes(params.platform));
  return (
    <div>
      <PageHeader
        title="Discover creators"
        description="Search the creator records visible to your brand. Metrics remain labeled as supplied or unavailable."
      />
      <form className="mt-8 grid gap-3 rounded-xl border border-line bg-white p-4 shadow-panel md:grid-cols-[1fr_180px_180px_auto]">
        <label className="flex items-center gap-2 rounded-md border border-line px-3">
          <Search className="size-4 text-muted" />
          <input
            name="q"
            defaultValue={params.q}
            className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"
            placeholder="Search name or niche"
          />
        </label>
        <select
          name="platform"
          defaultValue={params.platform}
          className="rounded-md border border-line px-3 py-2 text-sm"
        >
          <option value="">Any platform</option>
          <option value="instagram">Instagram</option>
          <option value="youtube">YouTube</option>
          <option value="tiktok">TikTok</option>
          <option value="x">X</option>
        </select>
        <input
          name="location"
          defaultValue={params.location}
          className="rounded-md border border-line px-3 py-2 text-sm"
          placeholder="Location"
        />
        <button className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white">
          Filter
        </button>
      </form>
      <p className="mt-4 text-xs text-muted">
        {creators.length} available creator records match these filters.
      </p>
      {creators.length ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {creators.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
      ) : (
        <div className="mt-5">
          <EmptyDashboardState
            title="No creator records match"
            description="Try a broader search or remove one of the filters. Creators must have a public, available profile to appear here."
          />
        </div>
      )}
      {params.campaignId && <CreatorMatchResults campaignId={params.campaignId} />}
    </div>
  );
}
