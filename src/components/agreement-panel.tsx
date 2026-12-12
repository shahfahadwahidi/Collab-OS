"use client";

import { useState, useTransition } from "react";
import {
  acceptAgreementAction,
  proposeAmendmentAction,
  respondAmendmentAction,
} from "@/app/collaborations/actions";

type Agreement = {
  id: string;
  status: string;
  agreement_summary: string | null;
  electronic_acceptance_notice: string;
  brand_accepted_at: string | null;
  creator_accepted_at: string | null;
};
type Amendment = {
  id: string;
  summary: string;
  status: string;
  proposed_by: string;
  brand_accepted_at: string | null;
  creator_accepted_at: string | null;
};
export function AgreementPanel({
  agreement,
  amendments,
  currentUserId,
}: {
  agreement: Agreement;
  amendments: Amendment[];
  currentUserId: string;
}) {
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  function run(task: () => Promise<unknown>, success: string) {
    startTransition(async () => {
      try {
        await task();
        setStatus(success);
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Could not update agreement.");
      }
    });
  }
  return (
    <section className="rounded-2xl border bg-white p-6 shadow-panel">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-deep">Agreement</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Accepted terms summary</h2>
        <span className="rounded-full bg-canvas px-3 py-1 text-xs capitalize">
          {agreement.status}
        </span>
      </div>
      <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-muted">
        {agreement.agreement_summary ??
          "Agreement summary is being prepared from the accepted offer terms."}
      </p>
      <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
        {agreement.electronic_acceptance_notice}
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-canvas p-4 text-sm">
          Brand acceptance
          <br />
          <span className="font-medium">
            {agreement.brand_accepted_at
              ? new Date(agreement.brand_accepted_at).toLocaleString()
              : "Pending"}
          </span>
        </div>
        <div className="rounded-xl bg-canvas p-4 text-sm">
          Creator acceptance
          <br />
          <span className="font-medium">
            {agreement.creator_accepted_at
              ? new Date(agreement.creator_accepted_at).toLocaleString()
              : "Pending"}
          </span>
        </div>
      </div>
      {agreement.status === "pending" && (
        <button
          disabled={isPending}
          onClick={() =>
            run(
              () => acceptAgreementAction(agreement.id),
              "Your electronic acceptance was recorded.",
            )
          }
          className="mt-5 rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white"
        >
          Accept agreement terms
        </button>
      )}
      <div className="mt-6 border-t pt-5">
        <h3 className="font-medium">Amendments</h3>
        {amendments.length > 0 && (
          <div className="mt-3 space-y-2">
            {amendments.map((amendment) => (
              <div key={amendment.id} className="rounded-xl border p-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span>{amendment.summary}</span>
                  <span className="text-xs capitalize text-muted">{amendment.status}</span>
                </div>
                {amendment.status === "pending" && amendment.proposed_by !== currentUserId && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() =>
                        run(
                          () => respondAmendmentAction(amendment.id, true),
                          "Amendment accepted by you.",
                        )
                      }
                      className="rounded-lg bg-ink px-3 py-2 text-xs font-medium text-white"
                    >
                      Accept amendment
                    </button>
                    <button
                      onClick={() =>
                        run(
                          () => respondAmendmentAction(amendment.id, false),
                          "Amendment declined.",
                        )
                      }
                      className="rounded-lg border px-3 py-2 text-xs"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <textarea
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          className="mt-4 min-h-20 w-full rounded-xl border px-3 py-2.5 text-sm"
          placeholder="Propose a mutually agreed change to the terms"
        />
        <button
          disabled={isPending || !summary.trim()}
          onClick={() =>
            run(
              () => proposeAmendmentAction(agreement.id, { summary }, summary),
              "Amendment proposed for both-party acceptance.",
            )
          }
          className="mt-3 rounded-xl border px-4 py-2.5 text-sm font-medium"
        >
          Propose amendment
        </button>
      </div>
      {status && (
        <p role="status" className="mt-4 text-sm text-muted">
          {status}
        </p>
      )}
    </section>
  );
}
