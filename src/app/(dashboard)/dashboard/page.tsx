import Link from "next/link";
import { ArrowUpRight, CircleCheck, Clock3, UsersRound } from "lucide-react";

const campaigns = [
  {
    name: "Summer skin, made social",
    status: "Active",
    creators: "24 / 30",
    progress: 80,
    color: "bg-violet",
  },
  {
    name: "The everyday edit",
    status: "In review",
    creators: "8 / 12",
    progress: 66,
    color: "bg-[#5C9AAA]",
  },
  {
    name: "Weekend table",
    status: "Draft",
    creators: "0 / 8",
    progress: 12,
    color: "bg-[#D6D9E2]",
  },
];

export default function DashboardPage() {
  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted">Monday, December 8, 2026</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em]">
            Good morning, Aster team.
          </h1>
          <p className="mt-2 text-muted">Here’s the pulse of your creator partnerships.</p>
        </div>
        <Link
          href="/brand/campaigns/new"
          className="w-fit rounded-full bg-violet px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet/15"
        >
          Create campaign
        </Link>
      </div>
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <Metric icon={UsersRound} label="Active creators" value="32" detail="↑ 14% this month" />
        <Metric
          icon={CircleCheck}
          label="Deliverables approved"
          value="86%"
          detail="↑ 8% this month"
        />
        <Metric icon={Clock3} label="Avg. approval time" value="2.4d" detail="↓ 0.6d this month" />
      </section>
      <section className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <div className="rounded-2xl border bg-white p-5 shadow-panel sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Campaigns</h2>
              <p className="mt-1 text-sm text-muted">Keep your active work moving.</p>
            </div>
            <a href="/brand/campaigns" className="text-sm font-medium text-violet-deep">
              View all <ArrowUpRight className="ml-1 inline size-4" />
            </a>
          </div>
          <div className="mt-6 space-y-5">
            {campaigns.map((campaign) => (
              <div
                key={campaign.name}
                className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-medium">{campaign.name}</p>
                    <span className="text-xs text-muted">{campaign.status}</span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canvas">
                    <div
                      className={`h-full rounded-full ${campaign.color}`}
                      style={{ width: `${campaign.progress}%` }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-muted">
                    <span>{campaign.progress}% complete</span>
                    <span>{campaign.creators} creators</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-ink p-6 text-white">
          <p className="text-sm text-white/60">Workspace signal</p>
          <p className="mt-5 text-5xl font-semibold tracking-[-0.06em]">
            4.8<span className="ml-1 text-xl text-white/40">/ 5</span>
          </p>
          <p className="mt-3 text-sm leading-6 text-white/60">
            Creator experience score across your active campaigns.
          </p>
          <div className="mt-8 border-t border-white/10 pt-4 text-xs text-white/50">
            Based on 18 recent reviews
          </div>
        </div>
      </section>
      <section className="mt-8 rounded-2xl border bg-white p-5 shadow-panel sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Recent activity</h2>
            <p className="mt-1 text-sm text-muted">A clear trail of what changed.</p>
          </div>
          <Link href="/brand" className="text-sm font-medium text-violet-deep">
            Open activity
          </Link>
        </div>
        <div className="mt-5 divide-y">
          {[
            "Maya Chen submitted a deliverable",
            "The everyday edit moved to review",
            "Noah Williams accepted your invitation",
          ].map((item, index) => (
            <div key={item} className="flex items-center gap-3 py-3 text-sm">
              <div
                className={`size-2 rounded-full ${index === 0 ? "bg-violet" : "bg-[#B9D9E0]"}`}
              />
              <span className="flex-1">{item}</span>
              <span className="text-xs text-muted">{index + 1}h ago</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof UsersRound;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-panel">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        <Icon className="size-4 text-violet" />
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">{value}</p>
      <p className="mt-2 text-xs font-medium text-[#4B8B68]">{detail}</p>
    </div>
  );
}
