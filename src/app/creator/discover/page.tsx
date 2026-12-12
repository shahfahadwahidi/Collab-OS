import Link from "next/link";
import { listPublishedCampaigns } from "@/lib/campaigns";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
export default async function CreatorDiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{
    niche?: string;
    platform?: string;
    location?: string;
    budgetMax?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  let result;
  let loadError: string | null = null;
  try {
    result = await listPublishedCampaigns({
      niche: params.niche,
      platform: params.platform,
      location: params.location,
      budgetMax: params.budgetMax ? Number(params.budgetMax) : undefined,
      page: Number(params.page ?? 1),
    });
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Could not load campaigns.";
    result = { data: [], count: 0, page: 1, pageSize: 12, totalPages: 0 };
  }
  return (
    <div>
      <PageHeader
        title="Discover campaigns"
        description="Find briefs where your point of view can make the work better."
      />
      <form className="mt-8 flex flex-wrap gap-3 rounded-2xl border bg-white p-4 shadow-panel">
        <input
          name="niche"
          defaultValue={params.niche}
          className="rounded-xl border px-3 py-2 text-sm"
          placeholder="Niche"
        />
        <select
          name="platform"
          defaultValue={params.platform}
          className="rounded-xl border px-3 py-2 text-sm"
        >
          <option value="">Any platform</option>
          <option value="instagram">Instagram</option>
          <option value="youtube">YouTube</option>
          <option value="tiktok">TikTok</option>
        </select>
        <input
          name="location"
          defaultValue={params.location}
          className="rounded-xl border px-3 py-2 text-sm"
          placeholder="Location"
        />
        <input
          name="budgetMax"
          type="number"
          min="0"
          defaultValue={params.budgetMax}
          className="w-32 rounded-xl border px-3 py-2 text-sm"
          placeholder="Max budget"
        />
        <button className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white">
          Filter
        </button>
      </form>
      {loadError ? (
        <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {loadError}
        </p>
      ) : result.data.length ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {result.data.map(
            (campaign: {
              id: string;
              name: string;
              brief: string;
              status: string;
              budget_max: number | null;
            }) => (
              <Link
                href={`/creator/campaigns/${campaign.id}`}
                key={campaign.id}
                className="rounded-2xl border bg-white p-5 shadow-panel hover:-translate-y-0.5"
              >
                <div className="flex justify-between">
                  <StatusPill status={campaign.status} />
                  <span className="text-sm text-muted">
                    {campaign.budget_max ? `$${campaign.budget_max}` : "Flexible budget"}
                  </span>
                </div>
                <h2 className="mt-5 font-semibold">{campaign.name}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{campaign.brief}</p>
                <p className="mt-5 text-sm font-medium text-violet-deep">View brief →</p>
              </Link>
            ),
          )}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed p-12 text-center">
          <p className="font-medium">No campaigns match those filters.</p>
          <p className="mt-2 text-sm text-muted">Try a broader niche or platform.</p>
        </div>
      )}
    </div>
  );
}
