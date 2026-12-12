"use client";

import { useState, useTransition } from "react";
import {
  approveGeneratedCampaignAction,
  generateCampaignDraftAction,
  saveGeneratedCampaignAction,
} from "./actions";

type GeneratedDraft = Awaited<ReturnType<typeof generateCampaignDraftAction>>;

export function AiCampaignForm() {
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);
  const [savedCampaignId, setSavedCampaignId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  function generate(formData: FormData) {
    setError(null);
    setSavedCampaignId(null);
    startTransition(async () => {
      try {
        setDraft(
          await generateCampaignDraftAction({
            brief: formData.get("brief"),
            brandContext: formData.get("brandContext") || undefined,
          }),
        );
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not generate a campaign draft.");
      }
    });
  }
  function save(formData: FormData) {
    if (!draft) return;
    setError(null);
    startTransition(async () => {
      try {
        const campaign = await saveGeneratedCampaignAction(
          {
            name: draft.title,
            brief: `${draft.description}\n\nTarget audience: ${draft.targetAudience}\n\nDeliverables: ${draft.deliverables.map((item) => `${item.quantity} × ${item.type}${item.notes ? ` — ${item.notes}` : ""}`).join(", ")}`,
            budgetMin: draft.suggestedBudget.min,
            budgetMax: draft.suggestedBudget.max,
            currency: draft.suggestedBudget.currency,
            applicationDeadline: new Date(
              formData.get("applicationDeadline") as string,
            ).toISOString(),
          },
          {
            niches: draft.creatorNicheRequirements,
            platforms: String(formData.get("platforms"))
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean),
            locations: String(formData.get("locations") ?? "")
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean),
            contentFormats: draft.deliverables.map((item) => item.type),
          },
        );
        setSavedCampaignId(campaign.id);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not save the AI draft.");
      }
    });
  }
  return (
    <div className="space-y-6">
      <form action={generate} className="rounded-2xl border bg-white p-6 shadow-panel">
        <h2 className="text-xl font-semibold">Generate with OpenAI</h2>
        <p className="mt-2 text-sm text-muted">
          Describe the campaign. OpenAI returns planning suggestions only; nothing is published
          automatically.
        </p>
        <textarea
          name="brief"
          required
          minLength={20}
          className="mt-5 min-h-32 w-full rounded-xl border px-4 py-3"
          placeholder="We are launching a skincare routine for..."
        />
        <input
          name="brandContext"
          className="mt-3 w-full rounded-xl border px-4 py-3"
          placeholder="Optional brand context, tone, or constraints"
        />
        <button
          disabled={isPending}
          className="mt-4 rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {isPending ? "Working…" : "Generate draft"}
        </button>
      </form>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {draft && (
        <section className="rounded-2xl border bg-white p-6 shadow-panel">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-deep">
                Review required
              </p>
              <h2 className="mt-2 text-2xl font-semibold">{draft.title}</h2>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
              AI suggestion
            </span>
          </div>
          <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-muted">
            {draft.description}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted">Target audience</p>
              <p className="mt-1 text-sm">{draft.targetAudience}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Suggested budget</p>
              <p className="mt-1 text-sm">
                {draft.suggestedBudget.currency} {draft.suggestedBudget.min}–
                {draft.suggestedBudget.max}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Duration</p>
              <p className="mt-1 text-sm">{draft.suggestedDurationDays} days</p>
            </div>
            <div>
              <p className="text-xs text-muted">Keywords</p>
              <p className="mt-1 text-sm">{draft.keywords.join(", ")}</p>
            </div>
          </div>
          <ul className="mt-6 space-y-2 text-sm">
            {draft.deliverables.map((item) => (
              <li key={`${item.type}-${item.quantity}`} className="rounded-lg bg-canvas px-3 py-2">
                {item.quantity} × {item.type}
                {item.notes ? ` — ${item.notes}` : ""}
              </li>
            ))}
          </ul>
          {draft.assumptionsToReview.length > 0 && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-medium">Review these assumptions</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {draft.assumptionsToReview.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {!savedCampaignId ? (
            <form action={save} className="mt-6 space-y-4 border-t pt-6">
              <p className="text-sm font-medium">
                Complete required publishing inputs before saving
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm">
                  Application deadline
                  <input
                    name="applicationDeadline"
                    type="datetime-local"
                    required
                    className="mt-2 w-full rounded-xl border px-3 py-2.5"
                  />
                </label>
                <label className="text-sm">
                  Platforms
                  <input
                    name="platforms"
                    required
                    placeholder="instagram, tiktok"
                    className="mt-2 w-full rounded-xl border px-3 py-2.5"
                  />
                </label>
                <label className="text-sm sm:col-span-2">
                  Audience locations, if known
                  <input
                    name="locations"
                    placeholder="United States, Canada"
                    className="mt-2 w-full rounded-xl border px-3 py-2.5"
                  />
                </label>
              </div>
              <button
                disabled={isPending}
                className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                Save as draft for review
              </button>
            </form>
          ) : (
            <div className="mt-6 border-t pt-6">
              <p className="text-sm text-muted">
                Saved as a private AI-generated draft. Review is explicit and required before
                publishing.
              </p>
              <button
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    try {
                      await approveGeneratedCampaignAction(savedCampaignId);
                    } catch (caught) {
                      setError(
                        caught instanceof Error ? caught.message : "Could not approve the draft.",
                      );
                    }
                  })
                }
                className="mt-4 rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                Approve reviewed draft
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
