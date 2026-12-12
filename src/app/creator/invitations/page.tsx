import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { respondInvitationAction } from "../actions";

export default async function CreatorInvitationsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data: creator } = auth.user
    ? await supabase
        .from("creator_profiles")
        .select("id")
        .eq("profile_id", auth.user.id)
        .maybeSingle()
    : { data: null };
  const { data: invitations } = creator
    ? await supabase
        .from("campaign_invitations")
        .select("id,campaign_id,message,status,expires_at,created_at")
        .eq("creator_profile_id", creator.id)
        .order("created_at", { ascending: false })
    : { data: [] };
  const campaignIds = invitations?.map((invitation) => invitation.campaign_id) ?? [];
  const { data: campaigns } = campaignIds.length
    ? await supabase
        .from("campaigns")
        .select("id,name,brief,budget_max,application_deadline")
        .in("id", campaignIds)
    : { data: [] };
  const campaignMap = new Map((campaigns ?? []).map((campaign) => [campaign.id, campaign]));
  return (
    <div>
      <PageHeader
        title="Invitations"
        description="Accept or decline invitations stored in Supabase."
      />
      <div className="mt-8 space-y-4">
        {!invitations?.length ? (
          <div className="rounded-2xl border border-dashed p-10 text-sm text-muted">
            No invitations yet.
          </div>
        ) : (
          invitations.map((invitation) => {
            const campaign = campaignMap.get(invitation.campaign_id);
            return (
              <article key={invitation.id} className="rounded-2xl border bg-white p-6 shadow-panel">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">
                      {campaign?.name ?? "Campaign invitation"}
                    </h2>
                    <p className="mt-2 text-sm text-muted">
                      {invitation.message ?? "A brand invited you to collaborate."}
                    </p>
                  </div>
                  <StatusPill status={invitation.status} />
                </div>
                {campaign?.brief && (
                  <p className="mt-5 line-clamp-3 text-sm leading-6 text-muted">{campaign.brief}</p>
                )}
                {invitation.status === "pending" && (
                  <div className="mt-6 flex gap-3 border-t pt-5">
                    <form action={respondInvitationAction}>
                      <input type="hidden" name="invitationId" value={invitation.id} />
                      <input type="hidden" name="status" value="accepted" />
                      <button className="rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white">
                        Accept invitation
                      </button>
                    </form>
                    <form action={respondInvitationAction}>
                      <input type="hidden" name="invitationId" value={invitation.id} />
                      <input type="hidden" name="status" value="declined" />
                      <button className="rounded-xl border px-4 py-2.5 text-sm">Decline</button>
                    </form>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
