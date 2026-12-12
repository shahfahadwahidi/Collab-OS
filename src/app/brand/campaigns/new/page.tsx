import Link from "next/link";
import { createDraftAction } from "../actions";
import { AiCampaignForm } from "../ai-campaign-form";
export default function NewCampaignPage() {
  return (
    <div className="max-w-3xl">
      <p className="text-sm text-muted">Campaigns / New</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Create a campaign draft</h1>
      <p className="mt-2 text-muted">
        A draft is private to your brand until it passes publishing validation.
      </p>
      <div className="mt-8">
        <AiCampaignForm />
      </div>
      <p className="my-8 text-center text-xs font-medium uppercase tracking-[0.18em] text-muted">
        Or create manually
      </p>
      <form
        action={createDraftAction}
        className="mt-8 rounded-2xl border bg-white p-6 shadow-panel sm:p-8"
      >
        <label className="block text-sm font-medium">
          Campaign name
          <input
            name="name"
            required
            minLength={3}
            className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-violet"
            placeholder="Summer skin, made social"
          />
        </label>
        <label className="mt-5 block text-sm font-medium">
          Brief
          <textarea
            name="brief"
            required
            minLength={30}
            className="mt-2 min-h-36 w-full rounded-xl border px-4 py-3 outline-none focus:border-violet"
            placeholder="Tell creators about the story, audience, and outcome."
          />
        </label>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Minimum budget
            <input
              name="budgetMin"
              type="number"
              min="0"
              className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-violet"
              placeholder="500"
            />
          </label>
          <label className="text-sm font-medium">
            Maximum budget
            <input
              name="budgetMax"
              type="number"
              min="1"
              required
              className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-violet"
              placeholder="20000"
            />
          </label>
          <label className="text-sm font-medium">
            Application deadline
            <input
              name="applicationDeadline"
              type="datetime-local"
              required
              className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-violet"
            />
          </label>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Niches <span className="font-normal text-muted">(comma separated)</span>
            <input
              name="niches"
              required
              className="mt-2 w-full rounded-xl border px-4 py-3"
              placeholder="beauty, skincare"
            />
          </label>
          <label className="text-sm font-medium">
            Platforms <span className="font-normal text-muted">(instagram, youtube, tiktok)</span>
            <input
              name="platforms"
              required
              className="mt-2 w-full rounded-xl border px-4 py-3"
              placeholder="instagram, tiktok"
            />
          </label>
          <label className="text-sm font-medium">
            Locations <span className="font-normal text-muted">(optional)</span>
            <input
              name="locations"
              className="mt-2 w-full rounded-xl border px-4 py-3"
              placeholder="United States, Canada"
            />
          </label>
          <label className="text-sm font-medium">
            Deliverables / formats
            <input
              name="contentFormats"
              required
              className="mt-2 w-full rounded-xl border px-4 py-3"
              placeholder="short video, story set"
            />
          </label>
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <Link
            href="/brand/campaigns"
            className="rounded-xl border px-4 py-2.5 text-sm font-medium"
          >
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
