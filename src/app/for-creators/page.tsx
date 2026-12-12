import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Check, Image, MessageSquareText } from "lucide-react";
import { PublicFooter, PublicNav, PublicShell, SectionHeading } from "@/components/public-site";

const benefits = [
  [
    Image,
    "A profile with a point of view",
    "Present your work, niche, and collaboration context clearly—without inventing audience claims.",
    "/creator/profile",
  ],
  [
    BriefcaseBusiness,
    "Briefs worth responding to",
    "Find campaigns with clear deliverables, eligibility, budgets, and timelines.",
    "/creator/discover",
  ],
  [
    MessageSquareText,
    "Terms before the work",
    "Keep proposals, offers, agreements, revisions, and approvals in one private workspace.",
    "/creator/collaborations",
  ],
] as const;

export default function ForCreatorsPage() {
  return (
    <PublicShell>
      <PublicNav />
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-16 lg:px-10 lg:pb-28 lg:pt-24">
        <p className="text-sm font-medium text-violet-deep">For creators</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-6xl">
          More of the work you actually want to make.
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-8 text-muted">
          Bring your point of view, discover briefs that fit, and keep the business side clear
          without losing the creative side.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-md bg-violet px-5 py-3.5 text-sm font-semibold text-white hover:bg-violet-deep"
          >
            Create your creator profile <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href="/how-it-works"
            className="rounded-md border bg-white px-5 py-3.5 text-sm font-semibold text-ink hover:bg-canvas"
          >
            See the workflow
          </Link>
        </div>
      </section>
      <section className="border-y bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <SectionHeading
            eyebrow="A better creator workspace"
            title="Your work deserves more context than a link in a spreadsheet."
          />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {benefits.map(([Icon, title, body, href]) => (
              <Link
                href={href}
                key={title}
                className="group rounded-lg border p-6 transition-[border-color,box-shadow] duration-normal hover:border-violet/40 hover:shadow-sm"
              >
                <Icon aria-hidden="true" className="size-5 text-violet-deep" />
                <h2 className="mt-7 font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-deep">
                  Explore{" "}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-12 flex gap-3 rounded-lg border border-violet/20 bg-violet-soft p-5 text-sm text-violet-deep">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>
              CollabOS distinguishes creator-provided information from verified information. Your
              profile should be clear, specific, and honest.
            </p>
          </div>
        </div>
      </section>
      <PublicFooter />
    </PublicShell>
  );
}
