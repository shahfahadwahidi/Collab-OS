import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { SuspendAccountForm, VerifyIndicatorForm } from "@/components/admin-controls";
export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id,display_name,account_type,is_public,created_at")
    .order("created_at", { ascending: false })
    .limit(50);
  return (
    <div>
      <PageHeader
        title="User management"
        description="Trust indicators are shown with their provenance; no badge is inferred from self-reported data."
      />
      <div className="mt-8 overflow-x-auto rounded-2xl border bg-white shadow-panel">
        <div className="min-w-[620px] divide-y">
          {profiles?.length ? (
            profiles.map((profile) => (
              <div
                key={profile.id}
                className="grid grid-cols-[1fr_130px_120px] items-center gap-4 p-5 text-sm"
              >
                <div>
                  <p className="font-medium">{profile.display_name}</p>
                  <p className="mt-1 text-xs text-muted">
                    Created {new Date(profile.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="capitalize text-muted">{profile.account_type}</span>
                <span className="text-xs text-muted">
                  {profile.is_public ? "Public profile" : "Private profile"}
                </span>
                <SuspendAccountForm profileId={profile.id} />
                <VerifyIndicatorForm profileId={profile.id} />
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <p className="font-medium">No users available</p>
              <p className="mt-2 text-sm text-muted">Connect an admin session to view users.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
