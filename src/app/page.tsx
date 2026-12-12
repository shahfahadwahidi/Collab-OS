import Link from "next/link";
import { ArrowRight, Check, LockKeyhole, Sparkles } from "lucide-react";
import {
  benefitItems,
  ProductPreview,
  PublicFooter,
  PublicNav,
  PublicShell,
  SectionHeading,
  workflowItems,
} from "@/components/public-site";

const faqs = [
  [
    "Who is CollabOS for?",
    "CollabOS is designed for brands, agencies, creators, and platform teams managing creator partnerships.",
  ],
  [
    "Does CollabOS process payments?",
    "The current MVP does not process payments. Compensation and agreement terms can be recorded, while payment records remain explicitly separate.",
  ],
  [
    "Can AI publish a campaign automatically?",
    "No. AI-generated campaign content is a draft that must be reviewed and approved by the brand before publishing.",
  ],
  [
    "Are performance metrics guaranteed?",
    "No. Metrics are shown only when supplied by supported integrations or verified reporting, with their source identified.",
  ],
];

export default function HomePage() {
  return (
    <PublicShell>
      <PublicNav />
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-14 lg:grid-cols-[.92fr_1.08fr] lg:px-10 lg:pb-28 lg:pt-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-2 text-xs font-medium text-violet-deep shadow-xs">
            <Sparkles aria-hidden="true" className="size-3.5" />
            The operating layer for creator partnerships
          </div>
          <h1 className="mt-7 max-w-xl text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.06em] text-ink sm:text-6xl lg:text-[72px]">
            Make every collaboration easier to move forward.
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-8 text-muted">
            CollabOS brings discovery, briefs, negotiation, delivery, and review into one calm
            workspace for brands and creators.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-md bg-violet px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-deep"
            >
              Create your workspace <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center rounded-md border bg-white px-5 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
            >
              See how it works
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
            {["Clear briefs", "Human-reviewed AI", "Explainable trust signals"].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <Check aria-hidden="true" className="size-4 text-violet" /> {item}
              </span>
            ))}
          </div>
        </div>
        <ProductPreview />
      </section>

      <section className="border-y bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-10 sm:grid-cols-3 lg:px-10">
          <Signal label="One shared brief" body="The context stays attached to the work." />
          <Signal
            label="Clearer decisions"
            body="Every offer, revision, and approval has a home."
          />
          <Signal
            label="Honest reporting"
            body="Verified and supplied information stays distinct."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <SectionHeading
          eyebrow="One system, two perspectives"
          title="The same partnership viewed from the right side of the table."
          description="Brands get a reliable campaign operating view. Creators get a professional place to present their work, respond to opportunities, and deliver with clarity."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {benefitItems.map(({ icon: Icon, title, body, href }) => (
            <Link
              key={title}
              href={href}
              className="group rounded-xl border bg-white p-7 shadow-sm transition-[border-color,box-shadow,transform] duration-normal hover:-translate-y-0.5 hover:border-violet/40 hover:shadow-md"
            >
              <span className="grid size-11 place-items-center rounded-md bg-violet-soft text-violet-deep">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-8 text-xl font-semibold tracking-[-0.02em]">{title}</h3>
              <p className="mt-3 max-w-md leading-7 text-muted">{body}</p>
              <span className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-violet-deep">
                Explore the workspace{" "}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <SectionHeading
            tone="light"
            eyebrow="How it works"
            title="A collaboration should feel like a connected process, not a trail of tabs."
            description="CollabOS gives each stage a clear next step while keeping the relationship visible."
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {workflowItems.map(({ icon: Icon, title, body }, index) => (
              <div key={title} className="bg-ink p-6">
                <div className="flex items-center justify-between">
                  <Icon aria-hidden="true" className="size-5 text-violet-300" />
                  <span className="text-xs text-white/40">0{index + 1}</span>
                </div>
                <h3 className="mt-12 font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/60">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-14 px-6 py-24 lg:grid-cols-[.8fr_1.2fr] lg:px-10">
        <SectionHeading
          eyebrow="Built for confidence"
          title="Useful context without invented certainty."
          description="Trust indicators, analytics, and AI recommendations make their source visible so people can make the final call."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TrustCard
            title="Source-aware metrics"
            body="Creator-provided, platform-verified, and third-party-verified information are shown differently."
            icon={LockKeyhole}
          />
          <TrustCard
            title="Human-reviewed AI"
            body="Generated briefs and recommendations support decisions; they do not silently make them."
            icon={Sparkles}
          />
          <TrustCard
            title="Private collaboration"
            body="Messages, offers, agreements, and files stay scoped to authorized participants."
            icon={Check}
          />
          <TrustCard
            title="Documented moderation"
            body="Reports and administrative decisions require reasons and leave an audit trail."
            icon={LockKeyhole}
          />
        </div>
      </section>

      <section className="border-y bg-white">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <SectionHeading eyebrow="Frequently asked" title="A clearer starting point." />
          <div className="mt-10 divide-y border-y">
            {faqs.map(([question, answer]) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-base font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="text-xl font-normal text-muted transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-2xl pt-3 text-sm leading-6 text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="rounded-xl bg-violet-soft px-6 py-12 sm:px-12 sm:py-16">
          <SectionHeading
            align="center"
            eyebrow="Start with clarity"
            title="Give your next partnership a better place to live."
            description="Create an account for the side of the collaboration you represent."
          />
          <div className="mt-8 flex justify-center">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-md bg-ink px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-violet-deep"
            >
              Create an account <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>
      <PublicFooter />
    </PublicShell>
  );
}

function Signal({ label, body }: { label: string; body: string }) {
  return (
    <div>
      <p className="font-semibold text-ink">{label}</p>
      <p className="mt-1 text-sm leading-6 text-muted">{body}</p>
    </div>
  );
}

function TrustCard({
  title,
  body,
  icon: Icon,
}: {
  title: string;
  body: string;
  icon: typeof Check;
}) {
  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <Icon aria-hidden="true" className="size-5 text-violet-deep" />
      <h3 className="mt-6 font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
    </div>
  );
}
