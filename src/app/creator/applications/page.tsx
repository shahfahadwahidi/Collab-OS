import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { withdrawAction } from "../actions";

export default async function CreatorApplicationsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data: creator } = auth.user
    ? await supabase
        .from("creator_profiles")
        .select("id")
        .eq("profile_id", auth.user.id)
        .maybeSingle()
    : { data: null };
  const { data: applications } = creator
    ? await supabase
        .from("campaign_applications")
        .select("id,campaign_id,pitch,proposed_rate,status,created_at")
        .eq("creator_profile_id", creator.id)
        .order("created_at", { ascending: false })
    : { data: [] };
  const campaignIds = applications?.map((application) => application.campaign_id) ?? [];
  const { data: campaigns } = campaignIds.length
    ? await supabase.from("campaigns").select("id,name").in("id", campaignIds)
    : { data: [] };
  const names = new Map((campaigns ?? []).map((campaign) => [campaign.id, campaign.name]));
  return (
    <div>
      <PageHeader
        title="My applications"
        description="Track proposals persisted to your creator account."
      />
      <div className="mt-8 overflow-x-auto rounded-2xl border bg-white shadow-panel">
        {!applications?.length ? (
          <p className="p-10 text-sm text-muted">You have not applied to any campaign yet.</p>
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b bg-canvas text-xs text-muted">
              <tr>
                <th className="px-5 py-3">Campaign</th>
                <th className="px-5 py-3">Proposal</th>
                <th className="px-5 py-3">Rate</th>
                <th className="px-5 py-3">Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application.id} className="border-b last:border-0">
                  <td className="px-5 py-4 font-medium">
                    {names.get(application.campaign_id) ?? "Campaign"}
                  </td>
                  <td className="max-w-sm px-5 py-4 text-muted">{application.pitch}</td>
                  <td className="px-5 py-4">
                    {application.proposed_rate == null ? "—" : `$${application.proposed_rate}`}
                  </td>
                  <td className="px-5 py-4">
                    <StatusPill status={application.status} />
                  </td>
                  <td className="px-5 py-4">
                    {["pending", "shortlisted"].includes(application.status) && (
                      <form action={withdrawAction}>
                        <input type="hidden" name="applicationId" value={application.id} />
                        <button className="text-xs font-medium text-muted hover:text-ink">
                          Withdraw
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
