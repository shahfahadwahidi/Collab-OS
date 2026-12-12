import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
export default async function AdminAuditPage() {
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from("admin_audit_logs")
    .select("id,action,target_type,target_id,reason,created_at,before_state,after_state")
    .order("created_at", { ascending: false })
    .limit(100);
  return (
    <div>
      <PageHeader
        title="Administrative audit log"
        description="Immutable operation records for moderation, trust verification, reports, and suspensions."
      />
      <div className="mt-8 overflow-x-auto rounded-2xl border bg-white shadow-panel">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b bg-canvas text-xs text-muted">
            <tr>
              <th className="px-5 py-3">Time</th>
              <th className="px-5 py-3">Action</th>
              <th className="px-5 py-3">Target</th>
              <th className="px-5 py-3">Reason</th>
            </tr>
          </thead>
          <tbody>
            {!logs?.length ? (
              <tr>
                <td colSpan={4} className="p-10 text-center text-muted">
                  No administrative events recorded.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-b last:border-0">
                  <td className="px-5 py-4 text-xs text-muted">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-5 py-4 font-medium">{log.action}</td>
                  <td className="px-5 py-4 text-muted">
                    {log.target_type}
                    {log.target_id ? ` · ${log.target_id}` : ""}
                  </td>
                  <td className="max-w-md px-5 py-4 text-muted">{log.reason}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
