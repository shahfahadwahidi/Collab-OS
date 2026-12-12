"use client";

import { useState, useTransition } from "react";
import { reviewDeliverableAction } from "@/app/collaborations/actions";

export function DeliverableReview({ deliverableId }: { deliverableId: string }) {
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  function submit(nextStatus: "approved" | "changes_requested" | "rejected") {
    startTransition(async () => {
      try {
        await reviewDeliverableAction(deliverableId, nextStatus, feedback);
        setStatus(nextStatus === "approved" ? "Approved." : "Revision request sent.");
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Could not update deliverable.");
      }
    });
  }
  return (
    <div className="mt-4 rounded-xl bg-canvas p-4">
      <label className="text-sm">
        Review feedback
        <textarea
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          className="mt-2 min-h-20 w-full rounded-xl border px-3 py-2.5"
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          disabled={isPending}
          onClick={() => submit("approved")}
          className="rounded-lg bg-violet px-3 py-2 text-xs font-semibold text-white"
        >
          Approve
        </button>
        <button
          disabled={isPending}
          onClick={() => submit("changes_requested")}
          className="rounded-lg border px-3 py-2 text-xs font-medium"
        >
          Request revisions
        </button>
      </div>
      {status && (
        <p role="status" className="mt-2 text-xs text-muted">
          {status}
        </p>
      )}
    </div>
  );
}
