import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CircleCheck,
  FileText,
  Sparkles,
  WalletCards,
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

export default async function CreatorDashboardPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name,bio,location")
    .eq("id", auth.user?.id ?? "")
    .maybeSingle();
  const { data: creator } = await supabase
    .from("creator_profiles")
    .select("id,niche,audience_summary,base_rate")
    .eq("profile_id", auth.user?.id ?? "")
    .maybeSingle();
  const [
    { data: applications },
    { data: invitations },
    { data: agreements },
    { data: notifications },
    { data: recommendations },
  ] = await Promise.all([
    creator
      ? supabase
          .from("campaign_applications")
          .select("id,status,campaign_id,created_at")
          .eq("creator_profile_id", creator.id)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    creator
      ? supabase
          .from("campaign_invitations")
          .select("id,status,campaign_id,created_at")
          .eq("creator_profile_id", creator.id)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    creator
      ? supabase
          .from("agreements")
          .select("id,status,campaign_id,created_at")
          .eq("creator_profile_id", creator.id)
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
    supabase
      .from("campaigns")
      .select("id,name,brief,budget_max,application_deadline")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(3),
  ]);
  const profileFields = [
    profile?.display_name,
    profile?.bio,
    profile?.location,
    creator?.niche,
    creator?.audience_summary,
    creator?.base_rate,
  ].filter(Boolean).length;
  const completion = Math.round((profileFields / 6) * 100);
  const pendingApplications =
    applications?.filter((item) => ["pending", "shortlisted"].includes(item.status)).length ?? 0;
  const pendingInvitations = invitations?.filter((item) => item.status === "pending").length ?? 0;
  const campaignIds = [
    ...new Set([
      ...(applications ?? []).map((item) => item.campaign_id),
      ...(agreements ?? []).map((item) => item.campaign_id),
    ]),
  ];
  const { data: campaignRows } = campaignIds.length
    ? await supabase.from("campaigns").select("id,name").in("id", campaignIds)
    : { data: [] };
  const campaignName = new Map((campaignRows ?? []).map((item) => [item.id, item.name]));
  const applicationCounts = ["pending", "shortlisted", "accepted", "rejected", "withdrawn"].map(
    (status) => ({
      label: status[0].toUpperCase() + status.slice(1),
      value: applications?.filter((item) => item.status === status).length ?? 0,
    }),
  );
  return (
    <div>
      <PageHeader
        eyebrow="Creator workspace"
        title={`Good morning, ${profile?.display_name?.split(" ")[0] ?? "creator"}.`}
        description="Keep your professional profile clear, your applications intentional, and your active work easy to deliver."
        action={
          <Link
            href="/creator/profile"
            className="rounded-md bg-violet px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-deep"
          >
            Edit profile
          </Link>
        }
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          icon={CircleCheck}
          label="Profile completion"
          value={`${completion}%`}
          note="Based on the profile fields currently saved."
          tone="accent"
        />
        <DashboardMetric
          icon={FileText}
          label="Open applications"
          value={pendingApplications}
          note="Applications still in review."
        />
        <DashboardMetric
          icon={BriefcaseBusiness}
          label="Invitations"
          value={pendingInvitations}
          note="Pending invitations waiting for a response."
        />
        <DashboardMetric
          icon={WalletCards}
          label="Accepted offers"
          value={agreements?.length ?? 0}
          note="Agreement records, not confirmed payment."
        />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <DashboardPanel
          title="Profile readiness"
          description="A complete profile gives brands enough context to evaluate your work."
        >
          <div className="flex items-center gap-5">
            <div
              className="grid size-24 shrink-0 place-items-center rounded-full border-[10px] border-violet-soft text-xl font-semibold text-ink"
              style={{
                background: `conic-gradient(hsl(var(--color-primary)) ${completion * 3.6}deg, hsl(var(--color-border)) 0deg)`,
              }}
            >
              <span className="grid size-16 place-items-center rounded-full bg-white">
                {completion}%
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-ink">
                {completion === 100 ? "Profile is ready" : "Finish the essentials"}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">
                {completion === 100
                  ? "Your saved profile has all current essentials."
                  : "Add the missing context before applying to more campaigns."}
              </p>
              <Link
                href="/creator/profile"
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-violet-deep"
              >
                Open profile <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </DashboardPanel>
        <DashboardPanel
          title="Application mix"
          description="Your persisted applications by current status."
        >
          <DataBars
            items={applicationCounts}
            empty="Apply to a campaign to see application status here."
          />
        </DashboardPanel>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <DashboardPanel
          title="Recommended campaigns"
          description="Active campaigns currently visible to creator accounts."
          href="/creator/discover"
        >
          <div>
            {recommendations?.length ? (
              recommendations.map((campaign) => (
                <StatusRow
                  key={campaign.id}
                  title={campaign.name}
                  detail={`${campaign.budget_max ? `${campaign.budget_max.toLocaleString()} USD ceiling` : "Flexible budget"} · ${campaign.application_deadline ? new Date(campaign.application_deadline).toLocaleDateString() : "No deadline"}`}
                  href={`/creator/campaigns/${campaign.id}`}
                />
              ))
            ) : (
              <EmptyDashboardState
                title="No active campaigns"
                description="Published campaigns will appear here when they are available to your account."
                href="/creator/discover"
                action="Browse campaigns"
              />
            )}
          </div>
        </DashboardPanel>
        <DashboardPanel
          title="Active collaborations"
          description="Your current agreement records."
          href="/creator/collaborations"
        >
          <div>
            {agreements?.length ? (
              agreements
                .slice(0, 4)
                .map((agreement) => (
                  <StatusRow
                    key={agreement.id}
                    title={campaignName.get(agreement.campaign_id) ?? "Campaign collaboration"}
                    detail={new Date(agreement.created_at).toLocaleDateString()}
                    status={agreement.status}
                    href={`/collaborations/${agreement.id}`}
                  />
                ))
            ) : (
              <EmptyDashboardState
                title="No active collaborations"
                description="Accepted offers become collaboration workspaces here."
              />
            )}
          </div>
        </DashboardPanel>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <DashboardPanel title="Notifications" description="Updates that need your attention.">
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
                description="Invitations, offer changes, and review updates will appear here."
              />
            )}
          </div>
        </DashboardPanel>
        <DashboardPanel title="Next useful step" description="Keep your creator workspace current.">
          <div className="rounded-lg bg-canvas p-4">
            <Sparkles className="size-5 text-violet" />
            <p className="mt-4 text-sm font-medium text-ink">
              {completion < 100
                ? "Complete your profile"
                : pendingInvitations
                  ? "Review an invitation"
                  : "Browse new campaigns"}
            </p>
            <p className="mt-1 text-sm leading-6 text-muted">
              {completion < 100
                ? "Add context brands can use to make a fair decision."
                : pendingInvitations
                  ? "Respond to the brands already interested in your work."
                  : "Find briefs that fit your niche and availability."}
            </p>
            <Link
              href={
                completion < 100
                  ? "/creator/profile"
                  : pendingInvitations
                    ? "/creator/invitations"
                    : "/creator/discover"
              }
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-violet-deep"
            >
              Continue <ArrowRight className="size-4" />
            </Link>
          </div>
        </DashboardPanel>
      </div>
    </div>
  );
}
