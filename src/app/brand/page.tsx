import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BriefcaseBusiness,
  CircleCheck,
  FileText,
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

export default async function BrandDashboard() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data: brand } = await supabase
    .from("brands")
    .select("id,company_name")
    .eq("profile_id", auth.user?.id ?? "")
    .maybeSingle();
  const { data: campaigns } = brand
    ? await supabase
        .from("campaigns")
        .select("id,name,status,budget_max,application_deadline")
        .eq("brand_id", brand.id)
        .order("created_at", { ascending: false })
    : { data: [] };
  const campaignIds = campaigns?.map((campaign) => campaign.id) ?? [];
  const [{ data: applications }, { data: agreements }, { data: notifications }] = await Promise.all(
    [
      campaignIds.length
        ? supabase
            .from("campaign_applications")
            .select("id,status,campaign_id,created_at")
            .in("campaign_id", campaignIds)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] }),
      campaignIds.length
        ? supabase
            .from("agreements")
            .select("id,status,campaign_id,creator_profile_id,created_at")
            .in("campaign_id", campaignIds)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] }),
      auth.user
        ? supabase
            .from("notifications")
            .select("id,title,body,created_at,read_at")
            .eq("profile_id", auth.user.id)
            .order("created_at", { ascending: false })
            .limit(4)
        : Promise.resolve({ data: [] }),
    ],
  );
  const activeCampaigns = campaigns?.filter((item) => item.status === "active") ?? [];
  const drafts = campaigns?.filter((item) => item.status === "draft") ?? [];
  const pendingApplications =
    applications?.filter((item) => ["pending", "shortlisted"].includes(item.status)).length ?? 0;
  const budgetCeiling = (campaigns ?? []).reduce((sum, item) => sum + (item.budget_max ?? 0), 0);
  const statusCounts = ["active", "draft", "paused", "closed"].map((status) => ({
    label: status[0].toUpperCase() + status.slice(1),
    value: campaigns?.filter((item) => item.status === status).length ?? 0,
  }));
  return (
    <div>
      <PageHeader
        eyebrow={brand?.company_name ?? "Brand workspace"}
        title="Good morning, your workspace is ready."
        description="A grounded view of campaigns, creator work, and the next decisions waiting for you."
        action={
          <Link
            href="/brand/campaigns/new"
            className="rounded-md bg-violet px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-deep"
          >
            Create campaign
          </Link>
        }
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          icon={BriefcaseBusiness}
          label="Active campaigns"
          value={activeCampaigns.length}
          note="Published campaign records owned by you."
          tone="accent"
        />
        <DashboardMetric
          icon={FileText}
          label="Applications to review"
          value={pendingApplications}
          note="Pending or shortlisted creator applications."
        />
        <DashboardMetric
          icon={UsersRound}
          label="Agreements"
          value={agreements?.length ?? 0}
          note="Persisted collaboration agreements."
        />
        <DashboardMetric
          icon={CircleCheck}
          label="Budget ceilings"
          value={budgetCeiling ? `${budgetCeiling.toLocaleString()} USD` : "—"}
          note="Sum of campaign budget ceilings, not spend."
        />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <DashboardPanel
          title="Campaign pulse"
          description="Status distribution across your campaigns."
          href="/brand/campaigns"
        >
          <DataBars items={statusCounts} empty="Create a campaign to see its status here." />
        </DashboardPanel>
        <DashboardPanel
          title="Needs your attention"
          description="Actions from your current workspace."
        >
          <div className="space-y-2">
            <StatusRow
              title={`${pendingApplications} applications`}
              detail="Review creator proposals"
              href="/brand/applications"
            />
            <StatusRow
              title={`${drafts.length} drafts`}
              detail="Finish and publish campaign briefs"
              href="/brand/campaigns"
            />
            <StatusRow
              title={`${agreements?.length ?? 0} collaborations`}
              detail="Open workspaces and review progress"
              href="/brand/collaborations"
            />
          </div>
        </DashboardPanel>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <DashboardPanel
          title="Recent campaigns"
          description="The latest campaign records from Supabase."
          href="/brand/campaigns"
        >
          <div>
            {campaigns?.length ? (
              campaigns
                .slice(0, 5)
                .map((campaign) => (
                  <StatusRow
                    key={campaign.id}
                    title={campaign.name}
                    detail={`${campaign.budget_max ? `${campaign.budget_max.toLocaleString()} USD` : "Budget not set"} · ${campaign.application_deadline ? new Date(campaign.application_deadline).toLocaleDateString() : "No deadline"}`}
                    status={campaign.status.replaceAll("_", " ")}
                    href={`/brand/campaigns/${campaign.id}/edit`}
                  />
                ))
            ) : (
              <EmptyDashboardState
                title="No campaigns yet"
                description="Create your first brief to start building a creator pipeline."
                href="/brand/campaigns/new"
                action="Create campaign"
              />
            )}
          </div>
        </DashboardPanel>
        <DashboardPanel
          title="Workspace activity"
          description="Recorded updates and notifications."
        >
          <div>
            {notifications?.length ? (
              notifications.map((notification) => (
                <StatusRow
                  key={notification.id}
                  title={notification.title}
                  detail={
                    notification.body ?? new Date(notification.created_at).toLocaleDateString()
                  }
                  status={notification.read_at ? "Read" : "New"}
                />
              ))
            ) : (
              <EmptyDashboardState
                title="No notifications"
                description="Status changes and collaboration updates will appear here."
              />
            )}
          </div>
        </DashboardPanel>
      </div>
      <div className="mt-6 rounded-xl border border-line bg-ink p-5 text-white sm:p-6">
        <div className="flex items-start gap-4">
          <Activity className="mt-1 size-5 text-violet-300" />
          <div>
            <p className="font-medium">Make the next move visible</p>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-white/60">
              Open an application queue, invite a creator, or review an active agreement. CollabOS
              only reports records your workspace can access.
            </p>
            <Link
              href="/brand/applications"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-violet-300"
            >
              Review applications <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
