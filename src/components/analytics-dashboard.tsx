import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";

function Metric({ label, value, note }: { label: string; value: string | number; note: string }) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-panel">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-xs leading-5 text-muted">{note}</p>
    </div>
  );
}
export async function AnalyticsDashboard({ role }: { role: "brand" | "creator" }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user)
    return <p className="rounded-2xl border border-dashed p-10">Sign in to view analytics.</p>;
  let campaignIds: string[] = [];
  let budget = 0;
  if (role === "brand") {
    const { data: brand } = await supabase
      .from("brands")
      .select("id")
      .eq("profile_id", auth.user.id)
      .maybeSingle();
    const { data: campaigns } = brand
      ? await supabase.from("campaigns").select("id,budget_max").eq("brand_id", brand.id)
      : { data: [] };
    campaignIds = campaigns?.map((campaign) => campaign.id) ?? [];
    budget = (campaigns ?? []).reduce((sum, campaign) => sum + (campaign.budget_max ?? 0), 0);
  } else {
    const { data: creator } = await supabase
      .from("creator_profiles")
      .select("id")
      .eq("profile_id", auth.user.id)
      .maybeSingle();
    const { data: applications } = creator
      ? await supabase
          .from("campaign_applications")
          .select("campaign_id")
          .eq("creator_profile_id", creator.id)
      : { data: [] };
    campaignIds = applications?.map((application) => application.campaign_id) ?? [];
  }
  const [{ data: applications }, { data: agreements }, { data: metrics }] = await Promise.all([
    campaignIds.length
      ? supabase.from("campaign_applications").select("id,status").in("campaign_id", campaignIds)
      : Promise.resolve({ data: [] }),
    campaignIds.length
      ? supabase.from("agreements").select("id,status,offer_id").in("campaign_id", campaignIds)
      : Promise.resolve({ data: [] }),
    campaignIds.length
      ? supabase
          .from("campaign_metrics")
          .select("impressions,reach,engagements,clicks,conversions,source,source_type")
          .in("campaign_id", campaignIds)
      : Promise.resolve({ data: [] }),
  ]);
  const agreementIds = agreements?.map((agreement) => agreement.id) ?? [];
  const offerIds =
    agreements?.map((agreement) => agreement.offer_id).filter((id): id is string => Boolean(id)) ??
    [];
  const [{ data: deliverables }, { data: offers }] = await Promise.all([
    agreementIds.length
      ? supabase.from("deliverables").select("id,status").in("agreement_id", agreementIds)
      : Promise.resolve({ data: [] }),
    offerIds.length
      ? supabase.from("collaboration_offers").select("amount,currency,status").in("id", offerIds)
      : Promise.resolve({ data: [] }),
  ]);
  const totalApplications = applications?.length ?? 0;
  const acceptedApplications =
    applications?.filter((application) => application.status === "accepted").length ?? 0;
  const approvedDeliverables =
    deliverables?.filter((deliverable) => deliverable.status === "approved").length ?? 0;
  const totalDeliverables = deliverables?.length ?? 0;
  const sum = (key: "impressions" | "reach" | "engagements" | "clicks" | "conversions") =>
    (metrics ?? []).reduce((total, metric) => total + (metric[key] ?? 0), 0);
  const committed = (offers ?? [])
    .filter((offer) => offer.status === "accepted")
    .reduce((total, offer) => total + offer.amount, 0);
  const sources = [
    ...new Set(
      (metrics ?? []).map((metric) => `${metric.source_type.replace("_", " ")} · ${metric.source}`),
    ),
  ];
  return (
    <div>
      <PageHeader
        title={role === "brand" ? "Campaign analytics" : "Earnings & performance"}
        description="Only persisted campaign records and supplied or verified metrics are shown."
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="Applications"
          value={totalApplications}
          note="Recorded applications in your collaborations."
        />
        <Metric
          label="Acceptance rate"
          value={
            totalApplications
              ? `${Math.round((acceptedApplications / totalApplications) * 100)}%`
              : "—"
          }
          note="Accepted applications divided by recorded applications."
        />
        <Metric
          label="Deliverable completion"
          value={
            totalDeliverables
              ? `${Math.round((approvedDeliverables / totalDeliverables) * 100)}%`
              : "—"
          }
          note="Approved deliverables divided by submitted records."
        />
        <Metric
          label={role === "brand" ? "Campaign budget" : "Accepted offers"}
          value={`${role === "brand" ? budget : committed} USD`}
          note={
            role === "brand"
              ? "Sum of campaign budget ceilings."
              : "Accepted offer commitments; not independently confirmed payment."
          }
        />
      </div>
      <section className="mt-6 rounded-2xl border bg-white p-6 shadow-panel">
        <h2 className="font-semibold">Supported performance metrics</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Metric
            label="Impressions"
            value={sum("impressions") || "—"}
            note="Supplied/verified only"
          />
          <Metric label="Reach" value={sum("reach") || "—"} note="Supplied/verified only" />
          <Metric
            label="Engagement"
            value={sum("engagements") || "—"}
            note="Supplied/verified only"
          />
          <Metric label="Clicks" value={sum("clicks") || "—"} note="Only when tracking exists" />
          <Metric
            label="Conversions"
            value={sum("conversions") || "—"}
            note="Only when tracking exists"
          />
        </div>
        {sources.length > 0 ? (
          <p className="mt-5 text-xs text-muted">Data sources: {sources.join(", ")}</p>
        ) : (
          <p className="mt-5 text-sm text-muted">
            No supported integration or verified reporting has supplied performance metrics yet.
          </p>
        )}
      </section>
    </div>
  );
}
