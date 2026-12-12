"use client";

import { useState, useTransition } from "react";
import { openDisputeAction } from "@/app/trust/actions";

export function DisputeForm({ campaignId }: { campaignId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await openDisputeAction({
              campaignId,
              subject: form.get("subject"),
              description: form.get("description"),
            });
            setMessage("Dispute opened for administrative review.");
            event.currentTarget.reset();
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not open dispute.");
          }
        });
      }}
      className="rounded-2xl border bg-white p-6 shadow-panel"
    >
      <h2 className="font-semibold">Open a dispute</h2>
      <p className="mt-1 text-sm text-muted">
        Use this when a collaboration issue needs formal administrative review.
      </p>
      <input
        name="subject"
        required
        minLength={3}
        maxLength={200}
        className="mt-4 w-full rounded-xl border px-3 py-2.5 text-sm"
        placeholder="Short description of the issue"
      />
      <textarea
        name="description"
        required
        minLength={10}
        maxLength={5000}
        className="mt-3 min-h-24 w-full rounded-xl border px-3 py-2.5 text-sm"
        placeholder="Describe what happened and include relevant context."
      />
      <button
        disabled={isPending}
        className="mt-3 rounded-xl border border-ink px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-50"
      >
        {isPending ? "Opening…" : "Open dispute"}
      </button>
      {message && (
        <p role="status" className="mt-3 text-sm text-muted">
          {message}
        </p>
      )}
    </form>
  );
}
