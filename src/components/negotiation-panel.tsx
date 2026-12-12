"use client";

import { useState, useTransition } from "react";
import { respondToOfferAction } from "@/app/collaborations/actions";

type Offer = {
  id: string;
  amount: number;
  currency: string;
  terms: unknown;
  status: string;
  created_by: string;
  created_at: string;
  parent_offer_id: string | null;
};
export function NegotiationPanel({
  offers,
  currentUserId,
}: {
  offers: Offer[];
  currentUserId: string;
}) {
  const [amount, setAmount] = useState("");
  const [terms, setTerms] = useState("Deliverables, deadline, revisions, and usage rights");
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const latest = offers[0];
  function respond(nextStatus: "accepted" | "declined" | "countered") {
    startTransition(async () => {
      try {
        await respondToOfferAction({
          offerId: latest.id,
          status: nextStatus,
          ...(nextStatus === "countered"
            ? {
                counterAmount: Number(amount),
                counterCurrency: latest.currency,
                counterTerms: { summary: terms, deliverables: terms },
              }
            : {}),
        });
        setStatus(nextStatus === "countered" ? "Counteroffer sent." : `Offer ${nextStatus}.`);
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Could not update offer.");
      }
    });
  }
  return (
    <section className="rounded-2xl border bg-white p-6 shadow-panel">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-deep">
            Negotiation
          </p>
          <h2 className="mt-2 text-xl font-semibold">Offer history</h2>
        </div>
        <span className="text-xs text-muted">
          {offers.length} version{offers.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="mt-5 space-y-3">
        {offers.map((offer) => (
          <div key={offer.id} className="rounded-xl border p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-medium">
                {offer.currency} {offer.amount}
              </p>
              <span className="rounded-full bg-canvas px-2.5 py-1 text-xs capitalize">
                {offer.status}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted">
              {offer.created_by === currentUserId ? "Sent by you" : "Sent by the other party"} ·{" "}
              {new Date(offer.created_at).toLocaleString()}
            </p>
            <pre className="mt-3 whitespace-pre-wrap text-xs text-muted">
              {JSON.stringify(offer.terms, null, 2)}
            </pre>
          </div>
        ))}
      </div>
      {latest &&
        ["sent", "countered"].includes(latest.status) &&
        latest.created_by !== currentUserId && (
          <div className="mt-5 border-t pt-5">
            <p className="text-sm font-medium">Respond to the latest offer</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <button
                disabled={isPending}
                onClick={() => respond("accepted")}
                className="rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white"
              >
                Accept
              </button>
              <button
                disabled={isPending}
                onClick={() => respond("declined")}
                className="rounded-xl border px-4 py-2.5 text-sm"
              >
                Decline
              </button>
              <input
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                type="number"
                min="0"
                placeholder="Counter amount"
                className="w-36 rounded-xl border px-3 py-2.5 text-sm"
              />
            </div>
            <textarea
              value={terms}
              onChange={(event) => setTerms(event.target.value)}
              className="mt-3 min-h-20 w-full rounded-xl border px-3 py-2.5 text-sm"
            />
            <button
              disabled={isPending || !amount}
              onClick={() => respond("countered")}
              className="mt-3 rounded-xl border px-4 py-2.5 text-sm font-medium"
            >
              Send counteroffer
            </button>
          </div>
        )}
      {status && (
        <p role="status" className="mt-4 text-sm text-muted">
          {status}
        </p>
      )}
    </section>
  );
}
