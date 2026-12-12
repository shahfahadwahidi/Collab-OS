import Link from "next/link";
import { ArrowLeft, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EmptyDashboardState } from "@/components/dashboard-primitives";
import { StatusPill } from "@/components/ui/status-pill";

export default async function CreatorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: creator } = await supabase
    .from("creator_profiles")
    .select(
      "id,profile_id,niche,audience_summary,base_rate,engagement_rate,follower_count,is_available",
    )
    .eq("id", id)
    .maybeSingle();
  if (!creator)
    return (
      <div className="rounded-xl border border-dashed border-line p-12 text-center">
        <h1 className="font-semibold">Creator profile unavailable</h1>
        <p className="mt-2 text-sm text-muted">
          This creator record is not visible or no longer exists.
        </p>
        <Link
          href="/brand/creators"
          className="mt-5 inline-flex rounded-md bg-ink px-3 py-2 text-sm font-medium text-white"
        >
          Back to creators
        </Link>
      </div>
    );
  const [{ data: profile }, { data: socials }, { data: portfolio }, { data: indicators }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name,location,bio,website_url")
        .eq("id", creator.profile_id)
        .maybeSingle(),
      supabase
        .from("creator_social_accounts")
        .select("platform,handle,profile_url,follower_count,is_verified")
        .eq("creator_profile_id", creator.id)
        .order("platform"),
      supabase
        .from("creator_portfolio_items")
        .select("id,title,description,external_url,media_type")
        .eq("creator_profile_id", creator.id)
        .eq("is_public", true)
        .order("sort_order"),
      supabase
        .from("profile_trust_indicators")
        .select("indicator_type,source,value_text,value_numeric,is_public")
        .eq("profile_id", creator.profile_id)
        .eq("is_public", true),
    ]);
  return (
    <div className="max-w-5xl">
      <Link
        href="/brand/creators"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Back to creators
      </Link>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <main className="rounded-xl border border-line bg-white p-6 shadow-panel sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="grid size-16 place-items-center rounded-xl bg-violet-soft text-lg font-semibold text-violet-deep">
              {profile?.display_name
                ?.split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase() ?? "CR"}
            </div>
            <Link
              href={`/brand/applications?creatorProfileId=${creator.id}`}
              className="rounded-md bg-violet px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-deep"
            >
              Invite to campaign
            </Link>
          </div>
          <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em]">
            {profile?.display_name ?? "Creator"}
          </h1>
          <p className="mt-2 text-muted">{creator.niche}</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <MapPin className="size-4" />
            {profile?.location ?? "Location not provided"}
          </p>
          {profile?.bio && (
            <p className="mt-6 max-w-2xl text-sm leading-7 text-muted">{profile.bio}</p>
          )}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Stat
              value={
                creator.follower_count == null
                  ? "Not supplied"
                  : creator.follower_count.toLocaleString()
              }
              label="Audience"
            />
            <Stat
              value={
                creator.engagement_rate == null ? "Not supplied" : `${creator.engagement_rate}%`
              }
              label="Engagement"
            />
            <Stat
              value={
                creator.base_rate == null
                  ? "Not supplied"
                  : `${creator.base_rate.toLocaleString()} USD`
              }
              label="Base rate"
            />
          </div>
          <section className="mt-8 border-t border-line pt-6">
            <h2 className="font-semibold">Connected platforms</h2>
            <div className="mt-4 space-y-2">
              {socials?.length ? (
                socials.map((social) => (
                  <div
                    key={social.platform}
                    className="flex items-center gap-3 rounded-lg bg-canvas p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {social.platform} · {social.handle}
                      </p>
                      <p className="text-xs text-muted">
                        {social.follower_count == null
                          ? "Audience not supplied"
                          : `${social.follower_count.toLocaleString()} followers supplied by creator`}
                      </p>
                    </div>
                    {social.is_verified && <StatusPill status="Verified" />}
                    {social.profile_url && (
                      <a
                        href={social.profile_url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${social.platform} profile`}
                      >
                        <ExternalLink className="size-4 text-muted" />
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <EmptyDashboardState
                  title="No connected platforms"
                  description="This creator has not connected a social account."
                />
              )}
            </div>
          </section>
          <section className="mt-8 border-t border-line pt-6">
            <h2 className="font-semibold">Portfolio</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {portfolio?.length ? (
                portfolio.map((item) => (
                  <a
                    key={item.id}
                    href={item.external_url ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-line p-4 hover:bg-canvas"
                  >
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">
                      {item.description ?? "No description"}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-violet-deep">
                      Open work <ExternalLink className="size-3" />
                    </span>
                  </a>
                ))
              ) : (
                <div className="sm:col-span-2">
                  <EmptyDashboardState
                    title="No public portfolio items"
                    description="This creator has not published portfolio work yet."
                  />
                </div>
              )}
            </div>
          </section>
        </main>
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-ink p-5 text-white">
            <ShieldCheck className="size-5 text-violet-300" />
            <h2 className="mt-4 font-semibold">Trust context</h2>
            <p className="mt-2 text-sm leading-6 text-white/60">
              Only public indicators and supplied profile information are shown. No recommendation
              alone should determine a hiring decision.
            </p>
            <div className="mt-5 border-t border-white/10 pt-4 text-xs text-white/60">
              {creator.is_available
                ? "Creator is marked available"
                : "Creator is not currently available"}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-white p-5 shadow-panel">
            <h2 className="font-semibold">Public indicators</h2>
            <div className="mt-4 space-y-3">
              {indicators?.length ? (
                indicators.map((indicator) => (
                  <div key={indicator.indicator_type}>
                    <p className="text-sm font-medium">
                      {indicator.indicator_type.replaceAll("_", " ")}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {indicator.value_text ?? indicator.value_numeric ?? "Recorded"} ·{" "}
                      {indicator.source.replaceAll("_", " ")}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted">
                  No public verification indicators are recorded.
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg bg-canvas p-4">
      <p className="text-lg font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  );
}
