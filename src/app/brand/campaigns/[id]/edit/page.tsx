import Link from "next/link";
import { getOwnedCampaign } from "@/lib/campaigns";
import { updateDraftAction } from "../../actions";

export default async function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = await getOwnedCampaign(id);
  if (!campaign)
    return <p className="rounded-2xl border border-dashed p-10">Campaign not found.</p>;
  const eligibility = campaign.campaign_eligibility;
  if (campaign.status !== "draft")
    return (
      <p className="rounded-2xl border border-dashed p-10">Only draft campaigns can be edited.</p>
    );
  return (
    <div className="max-w-3xl">
      <p className="text-sm text-muted">Campaigns / Edit</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Edit campaign draft</h1>
      <form
        action={updateDraftAction}
        className="mt-8 space-y-5 rounded-2xl border bg-white p-6 shadow-panel sm:p-8"
      >
        <input type="hidden" name="campaignId" value={campaign.id} />
        <label className="block text-sm font-medium">
          Campaign name
          <input
            name="name"
            required
            defaultValue={campaign.name}
            className="mt-2 w-full rounded-xl border px-4 py-3"
          />
        </label>
        <label className="block text-sm font-medium">
          Brief
          <textarea
            name="brief"
            required
            minLength={30}
            defaultValue={campaign.brief}
            className="mt-2 min-h-36 w-full rounded-xl border px-4 py-3"
          />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Minimum budget
            <input
              name="budgetMin"
              type="number"
              defaultValue={campaign.budget_min ?? ""}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium">
            Maximum budget
            <input
              name="budgetMax"
              required
              type="number"
              defaultValue={campaign.budget_max ?? ""}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium">
            Application deadline
            <input
              name="applicationDeadline"
              required
              type="datetime-local"
              defaultValue={campaign.application_deadline?.slice(0, 16)}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium">
            Niches
            <input
              name="niches"
              required
              defaultValue={eligibility?.niches?.join(", ") ?? ""}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium">
            Platforms
            <input
              name="platforms"
              required
              defaultValue={eligibility?.platforms?.join(", ") ?? ""}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium">
            Locations
            <input
              name="locations"
              defaultValue={eligibility?.locations?.join(", ") ?? ""}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium">
            Deliverables / formats
            <input
              name="contentFormats"
              required
              defaultValue={eligibility?.content_formats?.join(", ") ?? ""}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>
        </div>
        <div className="flex justify-end gap-3">
          <Link href="/brand/campaigns" className="rounded-xl border px-4 py-2.5 text-sm">
            Cancel
          </Link>
          <button className="rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white">
            Save draft
          </button>
        </div>
      </form>
    </div>
  );
}
