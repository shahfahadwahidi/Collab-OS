"use client";

import { useState, useTransition } from "react";
import { fileReportAction } from "@/app/trust/actions";

export function ReportForm({
  targetProfileId,
  targetCampaignId,
  targetDeliverableId,
}: {
  targetProfileId?: string;
  targetCampaignId?: string;
  targetDeliverableId?: string;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await fileReportAction({
              targetProfileId,
              targetCampaignId,
              targetDeliverableId,
              category: form.get("category"),
              description: form.get("description"),
            });
            setMessage("Report submitted for administrative review.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not submit report.");
          }
        });
      }}
      className="rounded-2xl border bg-white p-6 shadow-panel"
    >
      <h2 className="font-semibold">Report a concern</h2>
      <p className="mt-1 text-sm text-muted">
        Reports are private to the reporter and authorized administrators.
      </p>
      <select name="category" className="mt-4 w-full rounded-xl border px-3 py-2.5 text-sm">
        <option value="misrepresentation">Misrepresentation</option>
        <option value="fraud">Fraud</option>
        <option value="harassment">Harassment</option>
        <option value="copyright">Copyright</option>
        <option value="unsafe_content">Unsafe content</option>
        <option value="payment">Payment</option>
        <option value="other">Other</option>
      </select>
      <textarea
        name="description"
        required
        minLength={10}
        className="mt-3 min-h-24 w-full rounded-xl border px-3 py-2.5 text-sm"
        placeholder="Describe the concern and relevant evidence."
      />
      <button
        disabled={isPending}
        className="mt-3 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {isPending ? "Submitting…" : "Submit report"}
      </button>
      {message && (
        <p role="status" className="mt-3 text-sm text-muted">
          {message}
        </p>
      )}
    </form>
  );
}
