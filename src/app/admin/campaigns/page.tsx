import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { ModerateCampaignForm } from "@/components/admin-controls";
export default async function AdminCampaignsPage() {
  const supabase = await createClient();
  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("id,name,status,created_at")
    .order("created_at", { ascending: false })
    .limit(50);
  return (
    <div>
      <PageHeader
        title="Campaign moderation"
        description="Moderation changes are server-authorized and recorded in the admin audit log."
      />
      <div className="mt-8 overflow-hidden rounded-2xl border bg-white shadow-panel">
        <div className="divide-y">
          {campaigns?.length ? (
            campaigns.map((campaign) => (
              <div key={campaign.id} className="flex items-center gap-4 p-5">
                <div className="flex-1">
                  <p className="font-medium">{campaign.name}</p>
                  <p className="mt-1 text-xs text-muted">
                    {new Date(campaign.created_at).toLocaleDateString()}
                  </p>
                </div>
                <StatusPill status={campaign.status.replace("_", " ")} />
                <ModerateCampaignForm campaignId={campaign.id} />
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <p className="font-medium">No campaigns available</p>
              <p className="mt-2 text-sm text-muted">Connect an admin session to view campaigns.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
