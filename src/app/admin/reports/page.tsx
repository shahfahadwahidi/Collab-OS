import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { ResolveDisputeForm, ResolveReportForm } from "@/components/admin-controls";
export default async function ReportsPage() {
  const supabase = await createClient();
  const { data: reports } = await supabase
    .from("reports")
    .select("id,category,description,status,created_at")
    .in("status", ["open", "under_review"])
    .order("created_at", { ascending: false });
  const { data: disputes } = await supabase
    .from("disputes")
    .select("id,subject,description,status,created_at")
    .in("status", ["open", "under_review"])
    .order("created_at", { ascending: false });
  return (
    <div>
      <PageHeader
        title="Reports & disputes"
        description="Only authorized administrators can resolve these records. Every decision requires a reason."
      />
      <div className="mt-8 overflow-hidden rounded-2xl border bg-white shadow-panel">
        <div className="divide-y">
          {reports?.length ? (
            reports.map((report) => (
              <div key={report.id} className="p-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-medium">{report.category}</p>
                  <StatusPill status={report.status.replace("_", " ")} />
                </div>
                <p className="mt-2 text-sm leading-6 text-muted">{report.description}</p>
                <p className="mt-3 text-xs text-muted">
                  {new Date(report.created_at).toLocaleString()}
                </p>
                <ResolveReportForm reportId={report.id} />
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <p className="font-medium">No reports available</p>
              <p className="mt-2 text-sm text-muted">
                The list is empty or your admin session is not connected.
              </p>
            </div>
          )}
        </div>
      </div>
      <section className="mt-8 rounded-2xl border bg-white p-6 shadow-panel">
        <h2 className="font-semibold">Disputes</h2>
        <div className="mt-4 space-y-3">
          {!disputes?.length ? (
            <p className="text-sm text-muted">No disputes available.</p>
          ) : (
            disputes.map((dispute) => (
              <article key={dispute.id} className="rounded-xl border p-4">
                <div className="flex justify-between gap-3">
                  <p className="font-medium">{dispute.subject}</p>
                  <StatusPill status={dispute.status.replace("_", " ")} />
                </div>
                <p className="mt-2 text-sm text-muted">{dispute.description}</p>
                <ResolveDisputeForm disputeId={dispute.id} />
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
