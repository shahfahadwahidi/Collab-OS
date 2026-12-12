import Link from "next/link";
import {
  Activity,
  BriefcaseBusiness,
  FileText,
  ShieldCheck,
  TriangleAlert,
  UsersRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import {
  DashboardMetric,
  DashboardPanel,
  DataBars,
  EmptyDashboardState,
  StatusRow,
} from "@/components/dashboard-primitives";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const [
    { count: totalUsers },
    { count: totalCampaigns },
    { data: campaigns },
    { data: reports },
    { data: suspensions },
    { data: auditEvents },
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("campaigns").select("id", { count: "exact", head: true }),
    supabase
      .from("campaigns")
      .select("id,name,status,updated_at")
      .order("updated_at", { ascending: false })
      .limit(30),
    supabase
      .from("reports")
      .select("id,category,status,description,created_at,target_campaign_id,target_profile_id")
      .in("status", ["open", "under_review"])
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("account_suspensions")
      .select("id,profile_id,reason,status,created_at")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("admin_audit_logs")
      .select("id,action,target_type,reason,created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  const campaignStatuses = ["active", "draft", "in_review", "paused", "completed", "archived"].map(
    (status) => ({
      label: status.replace("_", " ").replace(/^./, (letter) => letter.toUpperCase()),
      value: campaigns?.filter((campaign) => campaign.status === status).length ?? 0,
    }),
  );
  return (
    <div>
      <PageHeader
        eyebrow="Restricted administration"
        title="Platform overview"
        description="Monitor trust and platform health with evidence-backed queues and an auditable record."
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          icon={UsersRound}
          label="Profiles"
          value={totalUsers ?? 0}
          note="Profiles visible to the administrator role."
          tone="accent"
        />
        <DashboardMetric
          icon={BriefcaseBusiness}
          label="Campaigns"
          value={totalCampaigns ?? 0}
          note="Campaign records across the platform."
        />
        <DashboardMetric
          icon={TriangleAlert}
          label="Open reports"
          value={reports?.length ?? 0}
          note="Open or under-review reports in the current queue."
        />
        <DashboardMetric
          icon={ShieldCheck}
          label="Active suspensions"
          value={suspensions?.length ?? 0}
          note="Documented account suspensions currently active."
        />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <DashboardPanel
          title="Campaign moderation pulse"
          description="Current campaign states, not an inferred quality score."
          href="/admin/campaigns"
        >
          <DataBars
            items={campaignStatuses}
            empty="No campaigns are currently visible to moderation."
          />
        </DashboardPanel>
        <DashboardPanel title="Admin actions" description="Go directly to an operational queue.">
          <div className="space-y-2">
            <StatusRow
              title={`${reports?.length ?? 0} reports`}
              detail="Investigate and document resolutions"
              href="/admin/reports"
            />
            <StatusRow
              title={`${suspensions?.length ?? 0} active suspensions`}
              detail="Review documented account actions"
              href="/admin/users"
            />
            <StatusRow
              title={`${auditEvents?.length ?? 0} recent events`}
              detail="Inspect the administrative trail"
              href="/admin/audit"
            />
          </div>
        </DashboardPanel>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <DashboardPanel
          title="Reports requiring review"
          description="Only reports with an open moderation status appear here."
          href="/admin/reports"
        >
          <div>
            {reports?.length ? (
              reports.map((report) => (
                <StatusRow
                  key={report.id}
                  title={report.category}
                  detail={`${report.description.slice(0, 90)}${report.description.length > 90 ? "…" : ""}`}
                  status={report.status.replace("_", " ")}
                  href="/admin/reports"
                />
              ))
            ) : (
              <EmptyDashboardState
                title="Queue is clear"
                description="There are no open or under-review reports visible right now."
              />
            )}
          </div>
        </DashboardPanel>
        <DashboardPanel
          title="Recent audit trail"
          description="Administrative actions with documented reasons."
          href="/admin/audit"
        >
          <div>
            {auditEvents?.length ? (
              auditEvents.map((event) => (
                <StatusRow
                  key={event.id}
                  title={event.action}
                  detail={`${event.target_type} · ${event.reason}`}
                />
              ))
            ) : (
              <EmptyDashboardState
                title="No audit events"
                description="Administrative actions will be recorded here when they occur."
              />
            )}
          </div>
        </DashboardPanel>
      </div>
      <div className="mt-6 rounded-xl border border-line bg-ink p-5 text-white sm:p-6">
        <div className="flex items-start gap-4">
          <Activity className="mt-1 size-5 text-violet-300" />
          <div>
            <p className="font-medium">Moderation without guesswork</p>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-white/60">
              Trust indicators and performance records remain explainable. Review the source,
              evidence, and audit reason before taking action.
            </p>
            <Link
              href="/admin/reports"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-violet-300"
            >
              <FileText className="size-4" /> Open reports queue
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
