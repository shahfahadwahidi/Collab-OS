"use client";

import { useState, useTransition } from "react";
import {
  moderateCampaign,
  resolveDispute,
  resolveReport,
  suspendAccount,
  verifyIndicator,
} from "@/app/admin/actions";

export function ResolveReportForm({ reportId }: { reportId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await resolveReport({
              reportId,
              status: form.get("status"),
              resolution: form.get("resolution"),
            });
            setMessage("Resolution recorded.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not resolve report.");
          }
        });
      }}
      className="mt-4 rounded-xl bg-canvas p-4"
    >
      <div className="flex gap-2">
        <select name="status" className="rounded-lg border px-2 py-2 text-xs">
          <option value="resolved">Resolve</option>
          <option value="dismissed">Dismiss</option>
        </select>
        <input
          required
          minLength={10}
          name="resolution"
          placeholder="Document the decision"
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-xs"
        />
        <button
          disabled={isPending}
          className="rounded-lg bg-ink px-3 py-2 text-xs font-medium text-white"
        >
          Save
        </button>
      </div>
      {message && (
        <p role="status" className="mt-2 text-xs text-muted">
          {message}
        </p>
      )}
    </form>
  );
}
export function ModerateCampaignForm({ campaignId }: { campaignId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await moderateCampaign({
              campaignId,
              status: form.get("status"),
              reason: form.get("reason"),
            });
            setMessage("Moderation action recorded.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not moderate campaign.");
          }
        });
      }}
      className="mt-3 flex flex-wrap gap-2"
    >
      <select name="status" className="rounded-lg border px-2 py-2 text-xs">
        <option value="in_review">Place in review</option>
        <option value="active">Restore active</option>
        <option value="archived">Archive</option>
      </select>
      <input
        required
        minLength={10}
        name="reason"
        placeholder="Document reason"
        className="min-w-40 flex-1 rounded-lg border px-3 py-2 text-xs"
      />
      <button
        disabled={isPending}
        className="rounded-lg bg-ink px-3 py-2 text-xs font-medium text-white"
      >
        Apply
      </button>
      {message && (
        <span role="status" className="self-center text-xs text-muted">
          {message}
        </span>
      )}
    </form>
  );
}
export function SuspendAccountForm({ profileId }: { profileId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await suspendAccount({
              profileId,
              reason: form.get("reason"),
              evidence: form.get("evidence") || undefined,
            });
            setMessage("Suspension recorded.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not suspend account.");
          }
        });
      }}
      className="mt-3 flex flex-wrap gap-2"
    >
      <input
        required
        minLength={10}
        name="reason"
        placeholder="Document suspension reason"
        className="min-w-40 flex-1 rounded-lg border px-3 py-2 text-xs"
      />
      <input
        name="evidence"
        placeholder="Evidence reference (optional)"
        className="min-w-40 flex-1 rounded-lg border px-3 py-2 text-xs"
      />
      <button
        disabled={isPending}
        className="rounded-lg bg-red-700 px-3 py-2 text-xs font-medium text-white"
      >
        Suspend
      </button>
      {message && (
        <span role="status" className="self-center text-xs text-muted">
          {message}
        </span>
      )}
    </form>
  );
}
export function ResolveDisputeForm({ disputeId }: { disputeId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await resolveDispute({
              disputeId,
              status: form.get("status"),
              resolution: form.get("resolution"),
            });
            setMessage("Dispute resolution recorded.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not resolve dispute.");
          }
        });
      }}
      className="mt-4 rounded-xl bg-canvas p-4"
    >
      <div className="flex gap-2">
        <select name="status" className="rounded-lg border px-2 py-2 text-xs">
          <option value="resolved">Resolve</option>
          <option value="dismissed">Dismiss</option>
        </select>
        <input
          required
          minLength={10}
          name="resolution"
          placeholder="Document the decision"
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-xs"
        />
        <button
          disabled={isPending}
          className="rounded-lg bg-ink px-3 py-2 text-xs font-medium text-white"
        >
          Save
        </button>
      </div>
      {message && (
        <p role="status" className="mt-2 text-xs text-muted">
          {message}
        </p>
      )}
    </form>
  );
}
export function VerifyIndicatorForm({ profileId }: { profileId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await verifyIndicator({
              profileId,
              indicatorType: form.get("indicatorType"),
              value: form.get("value"),
              evidence: form.get("evidence"),
              isPublic: form.get("isPublic") === "on",
            });
            setMessage("Verified indicator recorded and audited.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not verify indicator.");
          }
        });
      }}
      className="mt-3 flex flex-wrap gap-2"
    >
      <select name="indicatorType" className="rounded-lg border px-2 py-2 text-xs">
        <option value="identity">Identity</option>
        <option value="business">Business</option>
        <option value="audience_metrics">Audience metrics</option>
        <option value="payment_completion">Payment completion</option>
        <option value="feedback">Feedback</option>
      </select>
      <input
        required
        name="value"
        placeholder="Verified value"
        className="min-w-32 flex-1 rounded-lg border px-3 py-2 text-xs"
      />
      <input
        required
        name="evidence"
        placeholder="Evidence reference"
        className="min-w-32 flex-1 rounded-lg border px-3 py-2 text-xs"
      />
      <label className="flex items-center gap-1 text-xs">
        <input name="isPublic" type="checkbox" /> Public
      </label>
      <button
        disabled={isPending}
        className="rounded-lg bg-violet px-3 py-2 text-xs font-medium text-white"
      >
        Verify
      </button>
      {message && (
        <span role="status" className="self-center text-xs text-muted">
          {message}
        </span>
      )}
    </form>
  );
}
