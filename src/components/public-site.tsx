import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileCheck2,
  Layers3,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PublicNav({ compact = false }: { compact?: boolean }) {
  return (
    <nav
      aria-label="Public navigation"
      className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10"
    >
      <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-ink">
        <span className="grid size-8 place-items-center rounded-md bg-ink text-white">
          <Layers3 aria-hidden="true" className="size-4" />
        </span>
        CollabOS
      </Link>
      {!compact && (
        <div className="hidden items-center gap-6 text-sm text-muted md:flex">
          <Link className="transition-colors hover:text-ink" href="/how-it-works">
            How it works
          </Link>
          <Link className="transition-colors hover:text-ink" href="/for-brands">
            For brands
          </Link>
          <Link className="transition-colors hover:text-ink" href="/for-creators">
            For creators
          </Link>
          <Link className="transition-colors hover:text-ink" href="/pricing">
            Pricing
          </Link>
        </div>
      )}
      <div className="flex items-center gap-3 text-sm">
        <Link
          href="/login"
          className="hidden font-medium text-muted transition-colors hover:text-ink sm:block"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-md bg-ink px-3.5 py-2.5 font-medium text-white transition-colors hover:bg-violet-deep"
        >
          Get started
        </Link>
      </div>
    </nav>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-10">
        <div>
          <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
            <span className="grid size-7 place-items-center rounded-md bg-ink text-white">
              <Layers3 aria-hidden="true" className="size-3.5" />
            </span>
            CollabOS
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
            A shared operating layer for thoughtful brand and creator partnerships.
          </p>
        </div>
        <FooterGroup
          title="Product"
          links={[
            ["How it works", "/how-it-works"],
            ["For brands", "/for-brands"],
            ["For creators", "/for-creators"],
            ["Pricing", "/pricing"],
          ]}
        />
        <FooterGroup
          title="Account"
          links={[
            ["Sign in", "/login"],
            ["Create an account", "/register"],
            ["Reset password", "/forgot-password"],
          ]}
        />
        <div>
          <p className="text-sm font-semibold text-ink">Built with care</p>
          <p className="mt-3 text-sm leading-6 text-muted">
            Public pages describe the product honestly. No fabricated social proof or external
            performance claims.
          </p>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t px-6 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <span>© 2026 CollabOS</span>
        <span>Creator partnerships, organized.</span>
      </div>
    </footer>
  );
}

function FooterGroup({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <div className="mt-3 space-y-2.5">
        {links.map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className="block text-sm text-muted transition-colors hover:text-ink"
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  return <main className="min-h-screen bg-canvas">{children}</main>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-2xl")}>
      {eyebrow && (
        <p
          className={cn(
            "text-sm font-medium",
            tone === "light" ? "text-violet-300" : "text-violet-deep",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl",
          tone === "light" ? "text-white" : "text-ink",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-base leading-7",
            tone === "light" ? "text-white/60" : "text-muted",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-10 bg-violet/10 blur-3xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-xl border bg-white shadow-panel">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-md bg-ink text-white">
              <Layers3 aria-hidden="true" className="size-3.5" />
            </span>
            <span className="text-sm font-semibold">Campaign workspace</span>
          </div>
          <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
            In progress
          </span>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-[1.05fr_.95fr]">
          <div>
            <p className="text-xs font-medium text-muted">Campaign brief</p>
            <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em]">
              Summer skin, made social
            </h3>
            <p className="mt-3 text-sm leading-6 text-muted">
              A shared view of the brief, creator fit, terms, and work in motion.
            </p>
            <div className="mt-6 space-y-3">
              {["Brief approved", "Creator terms agreed", "Deliverables in review"].map(
                (item, index) => (
                  <div key={item} className="flex items-center gap-3 text-sm">
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-full",
                        index < 2
                          ? "bg-success-soft text-success"
                          : "bg-violet-soft text-violet-deep",
                      )}
                    >
                      {index < 2 ? (
                        <Check aria-hidden="true" className="size-3.5" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-violet" />
                      )}
                    </span>
                    <span className="text-ink">{item}</span>
                  </div>
                ),
              )}
            </div>
          </div>
          <div className="rounded-lg border bg-canvas p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Creator shortlist</p>
              <Search aria-hidden="true" className="size-4 text-muted" />
            </div>
            <div className="mt-4 space-y-3">
              {["Maya Chen", "Noah Williams", "Aisha Rahman"].map((name, index) => (
                <div
                  key={name}
                  className="flex items-center gap-2.5 border-t pt-3 first:border-0 first:pt-0"
                >
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-full text-[11px] font-semibold",
                      index === 0 ? "bg-violet-soft text-violet-deep" : "bg-white text-muted",
                    )}
                  >
                    {name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-ink">{name}</p>
                    <p className="text-[11px] text-muted">Profile and audience context</p>
                  </div>
                  <span className="text-[11px] font-medium text-violet-deep">Review</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 border-t bg-canvas/70 text-center">
          {["Brief", "Agreement", "Delivery"].map((item, index) => (
            <div
              key={item}
              className={cn(
                "border-r px-3 py-3 text-xs font-medium last:border-0",
                index === 1 ? "text-violet-deep" : "text-muted",
              )}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const workflowItems = [
  {
    icon: Search,
    title: "Find the right fit",
    body: "Search briefs and profiles with the context that makes a partnership make sense.",
  },
  {
    icon: MessageSquareText,
    title: "Shape the terms",
    body: "Keep invitations, proposals, offers, and counteroffers in one shared thread.",
  },
  {
    icon: FileCheck2,
    title: "Move the work forward",
    body: "Submit, review, revise, and approve deliverables without losing the brief.",
  },
  {
    icon: ShieldCheck,
    title: "Build confidence",
    body: "Keep provenance, feedback, and collaboration history visible and explainable.",
  },
];

export const benefitItems = [
  {
    icon: UsersRound,
    title: "For brands",
    body: "Turn a campaign brief into a clear operating view for your whole team.",
    href: "/for-brands",
  },
  {
    icon: Sparkles,
    title: "For creators",
    body: "Present your work clearly and spend more time on partnerships that fit.",
    href: "/for-creators",
  },
];

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-sm font-semibold text-violet-deep transition-colors hover:text-violet"
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );
}
