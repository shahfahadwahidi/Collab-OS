import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { closeAction, pauseAction, publishAction } from "./actions";
import { CampaignAssistant } from "@/components/ai-assistant";
import { EmptyDashboardState } from "@/components/dashboard-primitives";

export default async function BrandCampaignsPage() {
  const supabase = await createClient();
  const { data: user } = await supabase.auth.getUser();
  const { data: brand } = user.user
    ? await supabase.from("brands").select("id").eq("profile_id", user.user.id).maybeSingle()
    : { data: null };
  const { data, error } = brand
    ? await supabase
        .from("campaigns")
        .select("id,name,status,budget_max,application_deadline")
        .eq("brand_id", brand.id)
        .order("created_at", { ascending: false })
    : { data: [], error: null };
  const rows = data ?? [];
  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Create, publish, and keep every brief moving."
        action={
          <Link
            href="/brand/campaigns/new"
            className="inline-flex items-center gap-2 rounded-full bg-violet px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="size-4" />
            New campaign
          </Link>
        }
      />
      <div className="mt-8 overflow-hidden rounded-2xl border bg-white shadow-panel">
        {error ? (
          <p role="alert" className="p-6 text-sm text-danger">
            Campaigns could not be loaded: {error.message}
          </p>
        ) : rows.length ? (
          <div className="divide-y">
            {rows.map((row) => (
              <div key={row.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <p className="font-medium">{row.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    Budget {row.budget_max ? `$${row.budget_max}` : "Not set"} · Deadline{" "}
                    {row.application_deadline
                      ? new Date(row.application_deadline).toLocaleDateString()
                      : "Not set"}
                  </p>
                </div>
                <StatusPill status={String(row.status).replace("_", " ")} />
                {String(row.status) === "draft" && (
                  <div className="flex gap-2">
                    <Link
                      href={`/brand/campaigns/${row.id}/edit`}
                      className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-canvas"
                    >
                      Edit
                    </Link>
                    <form action={publishAction}>
                      <input type="hidden" name="campaignId" value={row.id} />
                      <button className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-canvas">
                        Publish
                      </button>
                    </form>
                  </div>
                )}
                {String(row.status) === "active" && (
                  <div className="flex gap-2">
                    <Link
                      href={`/brand/creators?campaignId=${row.id}`}
                      className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-canvas"
                    >
                      Matches
                    </Link>
                    <form action={pauseAction}>
                      <input type="hidden" name="campaignId" value={row.id} />
                      <button className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-canvas">
                        Pause
                      </button>
                    </form>
                    <form action={closeAction}>
                      <input type="hidden" name="campaignId" value={row.id} />
                      <button className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-canvas">
                        Close
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5 sm:p-8">
            <EmptyDashboardState
              title="No campaigns yet"
              description="Create a campaign brief to start receiving applications and inviting creators."
              href="/brand/campaigns/new"
              action="Create campaign"
            />
          </div>
        )}
      </div>
      <CampaignAssistant
        context={rows
          .map(
            (row) =>
              `${row.name}: status ${row.status}, budget ${row.budget_max ?? "not set"}, deadline ${row.application_deadline ?? "not set"}`,
          )
          .join("\n")}
      />
    </div>
  );
}
