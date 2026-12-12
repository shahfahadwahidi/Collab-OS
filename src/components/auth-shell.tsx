import Link from "next/link";
import { LockKeyhole, MessageSquareText, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { PublicNav } from "@/components/public-site";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-canvas">
      <PublicNav compact />
      <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-16 pt-8 lg:grid-cols-[.8fr_1fr] lg:px-10 lg:pb-24 lg:pt-16">
        <div className="hidden rounded-xl bg-ink p-10 text-white lg:flex lg:min-h-[620px] lg:flex-col lg:justify-between">
          <div>
            <p className="text-sm font-medium text-violet-300">CollabOS workspace</p>
            <h2 className="mt-5 max-w-md text-4xl font-semibold leading-tight tracking-[-0.05em]">
              Good partnerships deserve good infrastructure.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/60">
              Keep discovery, terms, files, and decisions connected without losing the human
              context.
            </p>
          </div>
          <div className="grid gap-3 text-sm text-white/70">
            <TrustLine icon={MessageSquareText} text="A private space for the work" />
            <TrustLine icon={ShieldCheck} text="Role-aware access and clear provenance" />
            <TrustLine icon={LockKeyhole} text="Server-side validation for sensitive actions" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-md self-center">
          {eyebrow && <p className="text-sm font-medium text-violet-deep">{eyebrow}</p>}
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm sm:p-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </main>
  );
}

function TrustLine({ icon: Icon, text }: { icon: typeof MessageSquareText; text: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-8 place-items-center rounded-md bg-white/10 text-violet-200">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      {text}
    </div>
  );
}

export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-medium text-violet-deep transition-colors hover:text-violet">
      {children}
    </Link>
  );
}
