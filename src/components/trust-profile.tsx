import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";

type TrustIndicator = {
  id: string;
  indicator_type: string;
  value_numeric: number | null;
  value_text: string | null;
  source: string;
  evidence_reference: string | null;
  verified_at: string | null;
};
function sourceLabel(source: string) {
  return source === "self_reported"
    ? "Self-reported"
    : source === "platform_verified"
      ? "Platform-verified"
      : "Third-party-verified";
}
function Indicator({ label, indicator }: { label: string; indicator?: TrustIndicator }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <p className="text-xs text-muted">{label}</p>
      {indicator ? (
        <>
          <p className="mt-1 font-medium">
            {indicator.value_text ?? indicator.value_numeric ?? "Recorded"}
          </p>
          <p className="mt-2 text-xs text-muted">
            {sourceLabel(indicator.source)}
            {indicator.evidence_reference ? ` · ${indicator.evidence_reference}` : ""}
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-muted">Not independently verified</p>
      )}
    </div>
  );
}

export async function TrustProfile({ role }: { role: "creator" | "brand" }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user)
    return (
      <p className="rounded-2xl border border-dashed p-10">Sign in to view trust information.</p>
    );
  const { data: profile } = await supabase
    .from("profiles")
    .select("id,display_name,account_type")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (!profile)
    return (
      <p className="rounded-2xl border border-dashed p-10">
        Complete onboarding to create a trust profile.
      </p>
    );
  const { data: indicators } = await supabase
    .from("profile_trust_indicators")
    .select("id,indicator_type,value_numeric,value_text,source,evidence_reference,verified_at")
    .eq("profile_id", profile.id)
    .order("created_at", { ascending: false });
  const indicatorMap = new Map(
    (indicators ?? []).map((indicator) => [indicator.indicator_type, indicator]),
  );
  const { data: reviews } = await supabase
    .from("reviews")
    .select("id,rating,body,created_at,reviewer_id")
    .eq("reviewee_id", profile.id)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(20);
  if (role === "creator") {
    const { data: creator } = await supabase
      .from("creator_profiles")
      .select("id")
      .eq("profile_id", profile.id)
      .maybeSingle();
    const { data: summary } = creator
      ? await supabase
          .from("creator_trust_summaries")
          .select("completed_collaborations,on_time_delivery_percent,indicators")
          .eq("creator_profile_id", creator.id)
          .maybeSingle()
      : { data: null };
    const { data: socials } = creator
      ? await supabase
          .from("creator_social_accounts")
          .select("id,platform,handle,is_verified,follower_count")
          .eq("creator_profile_id", creator.id)
          .order("platform")
      : { data: [] };
    return (
      <div>
        <PageHeader
          title="Creator trust profile"
          description="A transparent view of available identity, audience, collaboration, and feedback evidence."
        />
        <div className="mt-8 rounded-2xl border bg-ink p-6 text-white shadow-panel">
          <p className="text-xs uppercase tracking-[0.16em] text-violet-300">
            {profile.display_name}
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Trust profile</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">
            Only supported or explicitly submitted evidence appears here. Missing data is not
            interpreted as a negative signal.
          </p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Indicator label="Identity" indicator={indicatorMap.get("identity")} />
          <Indicator
            label="Verified audience metrics"
            indicator={
              indicatorMap.get("audience_metrics")?.source === "self_reported"
                ? undefined
                : indicatorMap.get("audience_metrics")
            }
          />
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs text-muted">Completed collaborations</p>
            <p className="mt-1 text-2xl font-semibold">
              {summary?.completed_collaborations ?? "—"}
            </p>
            <p className="mt-2 text-xs text-muted">Calculated from completed agreements.</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs text-muted">On-time delivery</p>
            <p className="mt-1 text-2xl font-semibold">
              {summary?.on_time_delivery_percent == null
                ? "—"
                : `${summary.on_time_delivery_percent}%`}
            </p>
            <p className="mt-2 text-xs text-muted">Calculated from persisted deliverables.</p>
          </div>
        </div>
        <section className="mt-6 rounded-2xl border bg-white p-6 shadow-panel">
          <h2 className="font-semibold">Connected social accounts</h2>
          {!socials?.length ? (
            <p className="mt-3 text-sm text-muted">No social accounts connected.</p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {socials.map((social) => (
                <div key={social.id} className="rounded-xl bg-canvas p-4">
                  <div className="flex justify-between gap-3">
                    <p className="font-medium capitalize">{social.platform}</p>
                    {social.is_verified && <StatusPill status="platform verified" />}
                  </div>
                  <p className="mt-1 text-sm text-muted">{social.handle}</p>
                  {social.follower_count != null && (
                    <p className="mt-2 text-xs text-muted">
                      {social.follower_count.toLocaleString()} followers · supplied by connected
                      account
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="mt-6 rounded-2xl border bg-white p-6 shadow-panel">
          <h2 className="font-semibold">Brand feedback</h2>
          {!reviews?.length ? (
            <p className="mt-3 text-sm text-muted">No published feedback available.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {reviews.map((review) => (
                <div key={review.id} className="rounded-xl bg-canvas p-4">
                  <p className="font-medium">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </p>
                  <p className="mt-2 text-sm text-muted">{review.body ?? "No written feedback."}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }
  const { data: brand } = await supabase
    .from("brands")
    .select("id,company_name,industry")
    .eq("profile_id", profile.id)
    .maybeSingle();
  const { data: campaigns } = brand
    ? await supabase.from("campaigns").select("id,status,budget_max").eq("brand_id", brand.id)
    : { data: [] };
  const confirmedPayments = (indicators ?? []).filter(
    (indicator) =>
      indicator.indicator_type === "payment_completion" && indicator.source !== "self_reported",
  );
  const disputes = campaigns?.length
    ? (
        await supabase
          .from("disputes")
          .select("id,status")
          .in(
            "campaign_id",
            campaigns.map((campaign) => campaign.id),
          )
      ).data
    : [];
  return (
    <div>
      <PageHeader
        title="Brand trust profile"
        description="A transparent view of business verification, campaign history, payment evidence, and disputes."
      />
      <div className="mt-8 rounded-2xl border bg-ink p-6 text-white shadow-panel">
        <p className="text-xs uppercase tracking-[0.16em] text-violet-300">
          {brand?.company_name ?? profile.display_name}
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Brand trust profile</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">
          Payment and verification indicators appear only when independently confirmed or explicitly
          labeled as self-reported.
        </p>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Indicator
          label="Verified business status"
          indicator={
            indicatorMap.get("business")?.source === "self_reported"
              ? undefined
              : indicatorMap.get("business")
          }
        />
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs text-muted">Completed campaigns</p>
          <p className="mt-1 text-2xl font-semibold">
            {campaigns?.filter((campaign) => campaign.status === "completed").length ?? 0}
          </p>
          <p className="mt-2 text-xs text-muted">Calculated from campaign status.</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs text-muted">Payment completion records</p>
          <p className="mt-1 text-2xl font-semibold">{confirmedPayments.length || "—"}</p>
          <p className="mt-2 text-xs text-muted">
            {confirmedPayments.length
              ? "Independently confirmed records."
              : "No independently confirmed payment records."}
          </p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs text-muted">Dispute history</p>
          <p className="mt-1 text-2xl font-semibold">{disputes?.length ?? 0}</p>
          <p className="mt-2 text-xs text-muted">
            Includes disputes opened on this brand’s campaigns.
          </p>
        </div>
      </div>
      <section className="mt-6 rounded-2xl border bg-white p-6 shadow-panel">
        <h2 className="font-semibold">Creator feedback</h2>
        {!reviews?.length ? (
          <p className="mt-3 text-sm text-muted">No published feedback available.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-xl bg-canvas p-4">
                <p className="font-medium">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </p>
                <p className="mt-2 text-sm text-muted">{review.body ?? "No written feedback."}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
