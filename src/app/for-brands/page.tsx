import Link from "next/link";
import { ArrowRight, Check, FileText, Search, Sparkles } from "lucide-react";
import { PublicFooter, PublicNav, PublicShell, SectionHeading } from "@/components/public-site";

const benefits = [
  [
    Search,
    "Discover with context",
    "Review creator profiles, portfolio work, audience information, and explainable fit signals in one place.",
  ],
  [
    FileText,
    "Turn briefs into a system",
    "Keep eligibility, deliverables, deadlines, revisions, and usage rights attached to the campaign.",
  ],
  [
    Sparkles,
    "Use AI with a review step",
    "Generate a structured starting point while keeping the final brief and decision with your team.",
  ],
] as const;

export default function ForBrandsPage() {
  return (
    <PublicShell>
      <PublicNav />
      <section className="mx-auto grid max-w-7xl gap-14 px-6 pb-20 pt-16 lg:grid-cols-[1fr_.85fr] lg:px-10 lg:pb-28 lg:pt-24">
        <div>
          <p className="text-sm font-medium text-violet-deep">For brands and agencies</p>
          <h1 className="mt-4 max-w-2xl text-5xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-6xl">
            Build the partnership, not another spreadsheet.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-muted">
            From first shortlist to final approval, CollabOS gives your team a shared operating view
            for creator work.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-md bg-violet px-5 py-3.5 text-sm font-semibold text-white hover:bg-violet-deep"
            >
              Create a brand workspace <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/how-it-works"
              className="rounded-md border bg-white px-5 py-3.5 text-sm font-semibold text-ink hover:bg-canvas"
            >
              See the workflow
            </Link>
          </div>
        </div>
        <div className="rounded-xl bg-ink p-7 text-white shadow-panel">
          <p className="text-sm text-white/50">Campaign control room</p>
          <div className="mt-8 space-y-4">
            {[
              "Brief and eligibility",
              "Creator review",
              "Offer and agreement",
              "Deliverable approval",
            ].map((item, index) => (
              <div
                key={item}
                className="flex items-center gap-3 border-b border-white/10 pb-4 last:border-0 last:pb-0"
              >
                <span className="grid size-7 place-items-center rounded-full bg-white/10 text-xs text-violet-200">
                  {index + 1}
                </span>
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
          <p className="mt-8 text-xs leading-5 text-white/40">
            A product preview of the workflow—not a performance claim.
          </p>
        </div>
      </section>
      <section className="border-y bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <SectionHeading
            eyebrow="For the team behind the campaign"
            title="The details stay connected as the work changes."
          />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {benefits.map(([Icon, title, body]) => (
              <article key={title} className="rounded-lg border p-6">
                <Icon aria-hidden="true" className="size-5 text-violet-deep" />
                <h2 className="mt-7 font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
                <Check aria-hidden="true" className="mt-6 size-4 text-success" />
              </article>
            ))}
          </div>
        </div>
      </section>
      <PublicFooter />
    </PublicShell>
  );
}
