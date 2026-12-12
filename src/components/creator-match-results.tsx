import { rankCreatorsForCampaign } from "@/lib/ai/matching-service";
import { StatusPill } from "@/components/ui/status-pill";

export async function CreatorMatchResults({ campaignId }: { campaignId: string }) {
  try {
    const results = await rankCreatorsForCampaign(campaignId);
    return (
      <section className="mt-8 rounded-2xl border bg-white p-6 shadow-panel">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-deep">
            Explainable recommendations
          </p>
          <h2 className="mt-2 text-xl font-semibold">Creator matches</h2>
          <p className="mt-1 text-sm text-muted">
            Scores combine multiple available signals. They never automatically reject or penalize a
            creator.
          </p>
        </div>
        <div className="mt-5 space-y-3">
          {results.length === 0 ? (
            <p className="text-sm text-muted">No eligible creator records are available yet.</p>
          ) : (
            results.slice(0, 10).map((result) => (
              <article key={result.creatorId} className="rounded-xl border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium">{result.creatorName}</h3>
                    <p className="mt-1 text-sm text-muted">{result.explanation}</p>
                  </div>
                  <StatusPill status={`${result.score}/100 match`} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {result.evidence.map((item) => (
                    <span
                      key={item.signal}
                      className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted"
                    >
                      {item.signal} · {item.source.replace("_", " ")}
                    </span>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    );
  } catch (error) {
    return (
      <p
        role="alert"
        className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {error instanceof Error ? error.message : "Could not load creator recommendations."}
      </p>
    );
  }
}
