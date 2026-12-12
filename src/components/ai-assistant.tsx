"use client";

import { useState, useTransition } from "react";
import { askCampaignQuestion, improveProfileWithAI } from "@/lib/ai/actions";

export function CampaignAssistant({ context }: { context: string }) {
  const [answer, setAnswer] = useState<Awaited<ReturnType<typeof askCampaignQuestion>> | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <section className="mt-8 rounded-2xl border bg-ink p-6 text-white shadow-panel">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-300">
        Campaign assistant
      </p>
      <h2 className="mt-2 text-xl font-semibold">Ask about your active briefs</h2>
      <form
        action={(formData) => {
          setError(null);
          startTransition(async () => {
            try {
              setAnswer(
                await askCampaignQuestion({
                  question: formData.get("question"),
                  campaignContext: context,
                }),
              );
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : "Assistant unavailable.");
            }
          });
        }}
        className="mt-4 flex flex-col gap-3 sm:flex-row"
      >
        <input
          name="question"
          required
          minLength={3}
          className="min-w-0 flex-1 rounded-xl border-0 px-4 py-3 text-sm text-ink"
          placeholder="What should I clarify before publishing?"
        />
        <button
          disabled={isPending}
          className="rounded-xl bg-violet px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {isPending ? "Thinking…" : "Ask assistant"}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-200">
          {error}
        </p>
      )}
      {answer && (
        <div className="mt-5 rounded-xl bg-white/10 p-4 text-sm">
          <p className="leading-6">{answer.answer}</p>
          {answer.recommendations.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-white/80">
              {answer.recommendations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {answer.missingInformation.length > 0 && (
            <p className="mt-3 text-amber-200">Missing: {answer.missingInformation.join(", ")}</p>
          )}
          {answer.shouldConfirmWithTeam && (
            <p className="mt-3 text-xs text-violet-200">
              Confirm this recommendation with your team before acting.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export function CreatorProfileAssistant({ context }: { context: string }) {
  const [result, setResult] = useState<Awaited<ReturnType<typeof improveProfileWithAI>> | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <section className="mt-8 rounded-2xl border bg-white p-6 shadow-panel">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-deep">
        Profile assistant
      </p>
      <h2 className="mt-2 text-xl font-semibold">Make your positioning clearer</h2>
      <form
        action={(formData) => {
          setError(null);
          startTransition(async () => {
            try {
              setResult(
                await improveProfileWithAI({
                  request: formData.get("request"),
                  profileContext: context,
                }),
              );
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : "Assistant unavailable.");
            }
          });
        }}
        className="mt-4 flex flex-col gap-3 sm:flex-row"
      >
        <input
          name="request"
          required
          minLength={3}
          className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm"
          placeholder="Improve my bio for beauty campaigns"
        />
        <button
          disabled={isPending}
          className="rounded-xl bg-violet px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {isPending ? "Working…" : "Get suggestions"}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {result && (
        <div className="mt-5 space-y-4 border-t pt-5 text-sm">
          {result.suggestedBio && (
            <div>
              <p className="font-medium">Suggested bio</p>
              <p className="mt-1 rounded-xl bg-canvas p-3 text-muted">{result.suggestedBio}</p>
            </div>
          )}
          {result.suggestedProposal && (
            <div>
              <p className="font-medium">Suggested proposal</p>
              <p className="mt-1 rounded-xl bg-canvas p-3 text-muted">{result.suggestedProposal}</p>
            </div>
          )}
          {result.improvements.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {result.improvements.map((item) => (
                <li key={`${item.area}-${item.suggestion}`}>
                  <span className="font-medium text-ink">{item.area}:</span> {item.suggestion}
                </li>
              ))}
            </ul>
          )}
          {result.claimsToVerify.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <p className="font-medium">Claims to verify before publishing</p>
              <ul className="mt-1 list-disc pl-5">
                {result.claimsToVerify.map((claim) => (
                  <li key={claim}>{claim}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
