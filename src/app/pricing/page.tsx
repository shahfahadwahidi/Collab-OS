import Link from "next/link";
import { Check } from "lucide-react";
import { PublicFooter, PublicNav, PublicShell, SectionHeading } from "@/components/public-site";

const plans = [
  {
    name: "Starter",
    price: "Free",
    detail: "For teams exploring a clearer workflow.",
    features: ["One active campaign", "Creator discovery", "Basic approvals"],
  },
  {
    name: "Studio",
    price: "Planned",
    detail: "For brands building a repeatable partnership engine.",
    features: ["More campaigns", "Advanced collaboration", "Campaign reporting"],
  },
  {
    name: "Scale",
    price: "Talk to us",
    detail: "For agencies and complex programs.",
    features: ["Multi-brand workspaces", "Admin controls", "Custom support"],
  },
];

export default function PricingPage() {
  return (
    <PublicShell>
      <PublicNav />
      <section className="mx-auto max-w-7xl px-6 pb-24 pt-16 lg:px-10 lg:pt-24">
        <SectionHeading
          align="center"
          eyebrow="Pricing"
          title="Start with the workflow you need today."
          description="CollabOS pricing is being shaped alongside the MVP. No payment flow is connected here, and no plan purchase is implied."
        />
        <div className="mx-auto mt-14 grid max-w-5xl gap-5 text-left lg:grid-cols-3">
          {plans.map((plan, index) => (
            <article
              key={plan.name}
              className={`rounded-lg border bg-white p-7 shadow-sm ${index === 1 ? "border-violet ring-2 ring-violet/10" : ""}`}
            >
              <p className="font-semibold">{plan.name}</p>
              <p className="mt-6 text-3xl font-semibold tracking-[-0.04em]">{plan.price}</p>
              <p className="mt-3 min-h-12 text-sm leading-6 text-muted">{plan.detail}</p>
              <Link
                href="/register"
                className="mt-7 block rounded-md border py-3 text-center text-sm font-semibold text-ink transition-colors hover:bg-canvas"
              >
                Create an account
              </Link>
              <div className="mt-8 space-y-3 border-t pt-6">
                {plan.features.map((feature) => (
                  <p key={feature} className="flex gap-2 text-sm text-muted">
                    <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
                    {feature}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <PublicFooter />
    </PublicShell>
  );
}
