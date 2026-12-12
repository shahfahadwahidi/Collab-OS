import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { inviteCreatorAction, reviewApplicationAction } from "../campaigns/actions";
import { sendOfferFormAction } from "@/app/collaborations/actions";

export default async function BrandApplicationsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data: brand } = auth.user
    ? await supabase.from("brands").select("id").eq("profile_id", auth.user.id).maybeSingle()
    : { data: null };
  const { data: campaigns } = brand
    ? await supabase.from("campaigns").select("id,name").eq("brand_id", brand.id)
    : { data: [] };
  const ids = campaigns?.map((campaign) => campaign.id) ?? [];
  const { data: applications } = ids.length
    ? await supabase
        .from("campaign_applications")
        .select("id,campaign_id,creator_profile_id,pitch,proposed_rate,status,created_at")
        .in("campaign_id", ids)
        .order("created_at", { ascending: false })
    : { data: [] };
  const creatorIds = applications?.map((application) => application.creator_profile_id) ?? [];
  const { data: creators } = creatorIds.length
    ? await supabase.from("creator_profiles").select("id,profile_id,niche").in("id", creatorIds)
    : { data: [] };
  const profileIds = creators?.map((creator) => creator.profile_id) ?? [];
  const { data: profiles } = profileIds.length
    ? await supabase.from("profiles").select("id,display_name,location").in("id", profileIds)
    : { data: [] };
  const campaignName = new Map((campaigns ?? []).map((campaign) => [campaign.id, campaign.name]));
  const creatorMap = new Map((creators ?? []).map((creator) => [creator.id, creator]));
  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
  const { data: discoverableCreators } = await supabase
    .from("creator_profiles")
    .select("id,profile_id,niche")
    .order("created_at", { ascending: false })
    .limit(30);
  const discoverableProfileIds = discoverableCreators?.map((creator) => creator.profile_id) ?? [];
  const { data: discoverableProfiles } = discoverableProfileIds.length
    ? await supabase.from("profiles").select("id,display_name").in("id", discoverableProfileIds)
    : { data: [] };
  const discoverableNames = new Map(
    (discoverableProfiles ?? []).map((profile) => [profile.id, profile.display_name]),
  );
  return (
    <div>
      <PageHeader
        title="Applications"
        description="Review real creator proposals attached to your campaigns."
      />
      <section className="mt-8 rounded-2xl border bg-ink p-6 text-white shadow-panel">
        <h2 className="font-semibold">Invite a creator directly</h2>
        <p className="mt-1 text-sm text-white/60">
          Invitations are persisted and notify the selected creator.
        </p>
        <form
          action={inviteCreatorAction}
          className="mt-5 grid gap-3 md:grid-cols-[1fr_1fr_1.5fr_auto]"
        >
          <select
            name="campaignId"
            required
            className="rounded-xl border-0 px-3 py-2.5 text-sm text-ink"
          >
            <option value="">Select campaign</option>
            {(campaigns ?? []).map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.name}
              </option>
            ))}
          </select>
          <select
            name="creatorProfileId"
            required
            className="rounded-xl border-0 px-3 py-2.5 text-sm text-ink"
          >
            <option value="">Select creator</option>
            {(discoverableCreators ?? []).map((creator) => (
              <option key={creator.id} value={creator.id}>
                {discoverableNames.get(creator.profile_id) ?? "Creator"} · {creator.niche}
              </option>
            ))}
          </select>
          <input
            name="message"
            required
            placeholder="Short invitation note"
            className="rounded-xl border-0 px-3 py-2.5 text-sm text-ink"
          />
          <button className="rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white">
            Send invite
          </button>
        </form>
      </section>
      <div className="mt-8 overflow-x-auto rounded-2xl border bg-white shadow-panel">
        {!applications?.length ? (
          <p className="p-10 text-sm text-muted">
            No applications yet. Publish a campaign to start receiving proposals.
          </p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b bg-canvas text-xs text-muted">
              <tr>
                <th className="px-5 py-3">Creator / campaign</th>
                <th className="px-5 py-3">Proposal</th>
                <th className="px-5 py-3">Rate</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Decision</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => {
                const creator = creatorMap.get(application.creator_profile_id);
                const profile = creator ? profileMap.get(creator.profile_id) : undefined;
                return (
                  <tr key={application.id} className="border-b last:border-0">
                    <td className="px-5 py-4">
                      <p className="font-medium">{profile?.display_name ?? "Creator"}</p>
                      <p className="text-xs text-muted">
                        {campaignName.get(application.campaign_id)} ·{" "}
                        {creator?.niche ?? "Niche not set"}
                      </p>
                    </td>
                    <td className="max-w-sm px-5 py-4 text-muted">{application.pitch}</td>
                    <td className="px-5 py-4">
                      {application.proposed_rate == null ? "—" : `$${application.proposed_rate}`}
                    </td>
                    <td className="px-5 py-4">
                      <StatusPill status={application.status} />
                    </td>
                    <td className="px-5 py-4">
                      <form action={reviewApplicationAction} className="flex gap-2">
                        <input type="hidden" name="applicationId" value={application.id} />
                        <select
                          name="status"
                          defaultValue="shortlisted"
                          className="rounded-lg border px-2 py-1.5 text-xs"
                        >
                          <option value="shortlisted">Shortlist</option>
                          <option value="accepted">Accept</option>
                          <option value="rejected">Reject</option>
                        </select>
                        <button className="rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-white">
                          Save
                        </button>
                      </form>
                      {application.status === "accepted" && creator && (
                        <details className="mt-3 text-xs">
                          <summary className="cursor-pointer font-medium text-violet-deep">
                            Send offer
                          </summary>
                          <form
                            action={sendOfferFormAction}
                            className="mt-2 space-y-2 rounded-lg bg-canvas p-3"
                          >
                            <input
                              type="hidden"
                              name="campaignId"
                              value={application.campaign_id}
                            />
                            <input type="hidden" name="creatorProfileId" value={creator.id} />
                            <input
                              required
                              name="amount"
                              type="number"
                              min="0"
                              placeholder="Amount"
                              className="w-full rounded-lg border px-2 py-1.5"
                            />
                            <input
                              required
                              name="deliverables"
                              placeholder="Deliverables"
                              className="w-full rounded-lg border px-2 py-1.5"
                            />
                            <input
                              required
                              name="deadline"
                              placeholder="Deadline"
                              className="w-full rounded-lg border px-2 py-1.5"
                            />
                            <input
                              required
                              name="revisions"
                              placeholder="Revisions"
                              className="w-full rounded-lg border px-2 py-1.5"
                            />
                            <input
                              required
                              name="usageRights"
                              placeholder="Usage rights"
                              className="w-full rounded-lg border px-2 py-1.5"
                            />
                            <button className="rounded-lg bg-ink px-3 py-1.5 font-medium text-white">
                              Send offer
                            </button>
                          </form>
                        </details>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
