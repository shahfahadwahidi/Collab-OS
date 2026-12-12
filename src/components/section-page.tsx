import {
  ArrowRight,
  BarChart3,
  Check,
  FileText,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  WalletCards,
} from "lucide-react";
import { DemoAction, DemoSubmit } from "@/components/demo-action";
import { CreatorCard } from "@/components/creator-card";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { campaigns, creators } from "@/lib/demo-data";

export function CampaignsPage() {
  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="A clear view of every brief, partnership, and deadline."
        action={
          <DemoAction>
            <Plus className="size-4" />
            New campaign
          </DemoAction>
        }
      />
      <div className="mt-8 overflow-hidden rounded-2xl border bg-white shadow-panel">
        <div className="flex flex-wrap gap-3 border-b p-4">
          <button className="rounded-xl bg-ink px-3 py-2 text-sm font-medium text-white">
            All campaigns
          </button>
          {["Active", "In review", "Draft"].map((filter) => (
            <button
              key={filter}
              className="rounded-xl px-3 py-2 text-sm text-muted hover:bg-canvas"
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="divide-y">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="grid gap-4 p-5 sm:grid-cols-[1fr_auto_auto] sm:items-center"
            >
              <div>
                <p className="font-medium">{campaign.name}</p>
                <p className="mt-1 text-sm text-muted">
                  {campaign.type} · Deadline {campaign.deadline}
                </p>
              </div>
              <div className="text-sm text-muted">
                {campaign.creators} creators · {campaign.budget}
              </div>
              <div className="flex items-center gap-3">
                <StatusPill status={campaign.status} />
                <MoreHorizontal className="size-4 text-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CreateCampaignPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="New campaign"
        title="Create a campaign"
        description="Start with the essentials. You can add creators and deliverables next."
      />
      <div className="mt-8 rounded-2xl border bg-white p-6 shadow-panel sm:p-8">
        <div className="mb-8 flex items-center gap-3 text-sm">
          <span className="grid size-7 place-items-center rounded-full bg-violet text-white">
            1
          </span>
          <span className="font-medium">Campaign brief</span>
          <span className="h-px flex-1 bg-line" />
          <span className="text-muted">2 · Creators</span>
          <span className="h-px flex-1 bg-line" />
          <span className="text-muted">3 · Review</span>
        </div>
        <div className="space-y-5">
          <label className="block text-sm font-medium">
            Campaign name
            <input
              className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-violet"
              placeholder="e.g. Summer skin, made social"
            />
          </label>
          <label className="block text-sm font-medium">
            What are you looking to make?
            <textarea
              className="mt-2 min-h-28 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-violet"
              placeholder="Describe the story, audience, and feeling behind this campaign."
            />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Budget
              <input
                className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-violet"
                placeholder="$20,000"
              />
            </label>
            <label className="text-sm font-medium">
              Launch date
              <input
                type="date"
                className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-violet"
              />
            </label>
          </div>
          <label className="block text-sm font-medium">
            Deliverables
            <div className="mt-2 flex flex-wrap gap-2">
              {["Instagram reel", "Story set", "Static post", "Usage rights"].map((item, index) => (
                <button
                  type="button"
                  key={item}
                  className={`rounded-full border px-3 py-2 text-xs ${index < 2 ? "border-violet bg-violet-soft text-violet-deep" : "text-muted"}`}
                >
                  {index < 2 ? "✓ " : "+ "}
                  {item}
                </button>
              ))}
            </div>
          </label>
        </div>
        <div className="mt-8 flex justify-end border-t pt-6">
          <DemoSubmit successLabel="Draft saved">
            <ArrowRight className="size-4" />
            Continue to creators
          </DemoSubmit>
        </div>
      </div>
    </div>
  );
}

export function DiscoverCreatorsPage({ query = "" }: { query?: string }) {
  const normalizedQuery = query.trim().toLowerCase();
  const filteredCreators = creators.filter((creator) =>
    [creator.name, creator.category, creator.location].some((value) =>
      value.toLowerCase().includes(normalizedQuery),
    ),
  );
  return (
    <div>
      <PageHeader
        title="Discover creators"
        description="Shortlist people whose audience and point of view fit the brief."
        action={
          <span className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm text-muted">
            <Filter className="size-4" />
            Search filters are available below
          </span>
        }
      />
      <div className="mt-8 flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-panel">
        <Search className="ml-2 size-4 text-muted" />
        <form
          id="creator-search"
          action="/brand/creators"
          method="get"
          className="flex min-w-0 flex-1 items-center"
        >
          <input
            name="q"
            defaultValue={query}
            className="min-w-0 flex-1 bg-transparent px-2 py-1 text-sm outline-none"
            placeholder="Search by name, category, or location"
          />
        </form>
        <button
          type="submit"
          form="creator-search"
          className="rounded-lg bg-ink px-3 py-2 text-xs font-medium text-white"
        >
          Search
        </button>
        <span className="hidden text-xs text-muted sm:block">
          {filteredCreators.length} demo creators
        </span>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {filteredCreators.map((creator) => (
          <CreatorCard key={creator.id} creator={creator} />
        ))}
        {filteredCreators.length === 0 && (
          <p className="col-span-full rounded-2xl border border-dashed p-10 text-center text-sm text-muted">
            No demo creators match this search.
          </p>
        )}
      </div>
    </div>
  );
}

export function SimpleTablePage({
  type,
}: {
  type: "applications" | "collaborations" | "users" | "moderation" | "reports";
}) {
  const title = {
    applications: "Applications",
    collaborations: "Active collaborations",
    users: "User management",
    moderation: "Campaign moderation",
    reports: "Reports & disputes",
  }[type];
  const rows =
    type === "users"
      ? [
          "Aster & Co. · Brand",
          "Maya Chen · Creator",
          "Northline Studio · Agency",
          "Leo Martin · Creator",
        ]
      : type === "reports"
        ? [
            "Missing disclosure on Summer skin",
            "Late deliverable · The everyday edit",
            "Profile verification request",
            "Counter-offer dispute",
          ]
        : ["Maya Chen", "Noah Williams", "Aisha Rahman", "Leo Martin"];
  return (
    <div>
      <PageHeader
        title={title}
        description="Demo data is presented for interaction design only; no external action is being taken."
        action={
          <span className="rounded-xl border px-3 py-2 text-xs text-muted">
            Demo view · export unavailable
          </span>
        }
      />
      <div className="mt-8 overflow-x-auto rounded-2xl border bg-white shadow-panel">
        <div className="min-w-[650px]">
          <div className="grid grid-cols-[1fr_160px_120px_40px] border-b px-5 py-3 text-xs font-medium text-muted">
            <span>{type === "users" ? "Account" : "Item"}</span>
            <span>Updated</span>
            <span>Status</span>
            <span />
          </div>
          {rows.map((row, index) => (
            <div
              key={row}
              className="grid grid-cols-[1fr_160px_120px_40px] items-center border-b px-5 py-4 text-sm last:border-0"
            >
              <span className="font-medium">{row}</span>
              <span className="text-muted">{index + 1}h ago</span>
              <StatusPill status={index === 0 ? "Active" : index === 1 ? "In review" : "Pending"} />
              <MoreHorizontal className="size-4 text-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AnalyticsPage({ creator = false }: { creator?: boolean }) {
  return (
    <div>
      <PageHeader
        title={creator ? "Earnings overview" : "Analytics"}
        description={
          creator
            ? "A transparent view of partnership income. No payments are processed here."
            : "Understand momentum across your campaigns. Social metrics are demo placeholders until connected."
        }
        action={
          <span className="rounded-xl border px-3 py-2 text-xs text-muted">
            Demo range · last 30 days
          </span>
        }
      />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {(creator
          ? [
              [WalletCards, "$8,240", "Booked this quarter"],
              [Check, "$3,680", "Approved"],
              [FileText, "4", "Active partnerships"],
            ]
          : [
              [BarChart3, "86%", "Deliverables approved"],
              [Check, "4.8 / 5", "Creator experience"],
              [FileText, "2.4d", "Average approval time"],
            ]
        ).map(([Icon, value, label]) => (
          <div key={label as string} className="rounded-2xl border bg-white p-5 shadow-panel">
            <Icon className="size-5 text-violet" />
            <p className="mt-5 text-3xl font-semibold tracking-[-0.05em]">{value as string}</p>
            <p className="mt-2 text-sm text-muted">{label as string}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl border bg-white p-6 shadow-panel">
        <div className="flex justify-between">
          <div>
            <h2 className="font-semibold">{creator ? "Income by month" : "Campaign momentum"}</h2>
            <p className="mt-1 text-sm text-muted">Presentation-only sample visualization</p>
          </div>
          <span className="text-xs text-muted">Jan — Dec</span>
        </div>
        <div className="mt-8 flex h-52 items-end gap-3 border-b border-l px-4">
          {[35, 48, 42, 66, 58, 72, 64, 88, 76, 92, 82, 96].map((height, index) => (
            <div key={index} className="group flex flex-1 flex-col justify-end">
              <div
                className="rounded-t-lg bg-violet/80 transition-colors group-hover:bg-violet"
                style={{ height: `${height}%` }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
