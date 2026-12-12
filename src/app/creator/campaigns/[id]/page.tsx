import { createClient } from "@/lib/supabase/server";
import { applyAction } from "../../actions";
export default async function CreatorCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: campaign } = await supabase
    .from("campaigns")
    .select(
      "id,name,brief,budget_min,budget_max,currency,application_deadline,campaign_eligibility(*)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!campaign)
    return (
      <div className="rounded-2xl border border-dashed p-12 text-center">
        <h1 className="font-semibold">Campaign unavailable</h1>
        <p className="mt-2 text-sm text-muted">
          It may be closed or no longer accepting applications.
        </p>
      </div>
    );
  return (
    <div className="max-w-3xl">
      <p className="text-sm text-muted">Discover / Campaign brief</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">{campaign.name}</h1>
      <p className="mt-6 whitespace-pre-wrap text-lg leading-8 text-muted">{campaign.brief}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-canvas p-4">
          <p className="text-xs text-muted">Budget</p>
          <p className="mt-1 font-semibold">
            {campaign.budget_max
              ? `${campaign.currency} ${campaign.budget_min ?? 0}–${campaign.budget_max}`
              : "Flexible"}
          </p>
        </div>
        <div className="rounded-xl bg-canvas p-4">
          <p className="text-xs text-muted">Apply by</p>
          <p className="mt-1 font-semibold">
            {campaign.application_deadline
              ? new Date(campaign.application_deadline).toLocaleDateString()
              : "Open"}
          </p>
        </div>
        <div className="rounded-xl bg-canvas p-4">
          <p className="text-xs text-muted">Creator criteria</p>
          <p className="mt-1 font-semibold">
            {campaign.campaign_eligibility?.niches?.join(", ") ?? "See brief"}
          </p>
        </div>
      </div>
      <div className="mt-8 rounded-2xl border bg-white p-6 shadow-panel">
        <h2 className="font-semibold">Send your proposal</h2>
        <form action={applyAction} className="mt-5 space-y-4">
          <input type="hidden" name="campaignId" value={campaign.id} />
          <label className="block text-sm font-medium">
            Why are you a fit?
            <textarea
              name="pitch"
              required
              minLength={30}
              className="mt-2 min-h-32 w-full rounded-xl border px-4 py-3 outline-none focus:border-violet"
            />
          </label>
          <label className="block text-sm font-medium">
            Your proposed rate
            <input
              name="proposedRate"
              required
              type="number"
              min="0"
              className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-violet"
            />
          </label>
          <button className="rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white">
            Apply to campaign
          </button>
        </form>
      </div>
    </div>
  );
}
