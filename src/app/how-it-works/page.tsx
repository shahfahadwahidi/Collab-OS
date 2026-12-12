import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  PublicFooter,
  PublicNav,
  PublicShell,
  SectionHeading,
  workflowItems,
} from "@/components/public-site";

export default function HowItWorksPage() {
  return (
    <PublicShell>
      <PublicNav />
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-16 lg:px-10 lg:pt-24">
        <SectionHeading
          eyebrow="How it works"
          title="The operational side of a partnership, made legible."
          description="CollabOS keeps the brief, people, terms, files, and decisions connected from the first search to the final review."
        />
        <div className="mt-14 grid gap-px overflow-hidden rounded-xl border bg-line md:grid-cols-2 lg:grid-cols-4">
          {workflowItems.map(({ icon: Icon, title, body }, index) => (
            <article key={title} className="bg-white p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <Icon aria-hidden="true" className="size-5 text-violet-deep" />
                <span className="text-xs text-muted">0{index + 1}</span>
              </div>
              <h2 className="mt-14 text-lg font-semibold tracking-[-0.02em]">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="border-y bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10">
          <SectionHeading
            eyebrow="A shared rhythm"
            title="Everyone knows what happened, what is next, and who owns it."
          />
          <div className="space-y-5 text-sm leading-7 text-muted">
            <p>
              Brands can shape a clear brief, review creator context, and keep approvals moving
              without rebuilding the same spreadsheet for every campaign.
            </p>
            <p>
              Creators can present their work, respond to invitations, negotiate terms, and submit
              deliverables without losing the creative context.
            </p>
            <p>
              Both sides get an auditable collaboration record instead of a scattered trail of
              messages and files.
            </p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="flex flex-col justify-between gap-6 rounded-xl bg-ink p-8 text-white sm:p-12 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-violet-300">Ready when you are</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
              Start with one partnership and make the process repeatable.
            </h2>
          </div>
          <Link
            href="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-white px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-violet-soft"
          >
            Create an account <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
      <PublicFooter />
    </PublicShell>
  );
}
