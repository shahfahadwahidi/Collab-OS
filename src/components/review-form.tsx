"use client";
import { useState, useTransition } from "react";
import { submitReviewAction } from "@/app/collaborations/actions";
export function ReviewForm({ campaignId, revieweeId }: { campaignId: string; revieweeId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await submitReviewAction(
              campaignId,
              revieweeId,
              Number(form.get("rating")),
              String(form.get("body") ?? ""),
            );
            setMessage("Feedback submitted for moderation.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not submit feedback.");
          }
        });
      }}
      className="rounded-2xl border bg-white p-6 shadow-panel"
    >
      <h2 className="font-semibold">Leave feedback</h2>
      <p className="mt-1 text-sm text-muted">
        Feedback is submitted as pending and only becomes public after moderation.
      </p>
      <div className="mt-4 flex gap-3">
        <select name="rating" className="rounded-xl border px-3 py-2.5 text-sm">
          {[5, 4, 3, 2, 1].map((rating) => (
            <option key={rating} value={rating}>
              {rating} / 5
            </option>
          ))}
        </select>
        <input
          name="body"
          required
          minLength={3}
          placeholder="Share specific feedback"
          className="min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-sm"
        />
      </div>
      <button
        disabled={isPending}
        className="mt-3 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        Submit feedback
      </button>
      {message && (
        <p role="status" className="mt-3 text-sm text-muted">
          {message}
        </p>
      )}
    </form>
  );
}
