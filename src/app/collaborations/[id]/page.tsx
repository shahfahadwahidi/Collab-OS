import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CollaborationChat } from "@/components/collaboration-chat";
import { DeliverableReview } from "@/components/deliverable-review";
import { DeliverableUpload } from "@/components/deliverable-upload";
import { NegotiationPanel } from "@/components/negotiation-panel";
import { AgreementPanel } from "@/components/agreement-panel";
import { StatusPill } from "@/components/ui/status-pill";
import { ReviewForm } from "@/components/review-form";
import { ReportForm } from "@/components/report-form";
import { DisputeForm } from "@/components/dispute-form";

export default async function CollaborationWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user)
    return (
      <p className="rounded-2xl border border-dashed p-10">Sign in to open this collaboration.</p>
    );
  const { data: agreement } = await supabase
    .from("agreements")
    .select(
      "id,campaign_id,creator_profile_id,status,agreement_summary,electronic_acceptance_notice,brand_accepted_at,creator_accepted_at",
    )
    .eq("id", id)
    .maybeSingle();
  if (!agreement)
    return (
      <p className="rounded-2xl border border-dashed p-10">
        Collaboration not found or you do not have access.
      </p>
    );
  const [
    { data: campaign },
    { data: offers },
    { data: deliverables },
    { data: amendments },
    { data: messages },
    { data: creator },
  ] = await Promise.all([
    supabase
      .from("campaigns")
      .select("id,name,brief,brand_id")
      .eq("id", agreement.campaign_id)
      .maybeSingle(),
    supabase
      .from("collaboration_offers")
      .select("id,amount,currency,terms,status,created_by,created_at,parent_offer_id")
      .eq("campaign_id", agreement.campaign_id)
      .eq("creator_profile_id", agreement.creator_profile_id)
      .order("created_at", { ascending: false }),
    supabase
      .from("deliverables")
      .select(
        "id,agreement_id,title,description,media_path,submission_notes,due_at,status,revision_number,final_delivery_at,created_at",
      )
      .eq("agreement_id", agreement.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("agreement_amendments")
      .select("id,summary,status,proposed_by,brand_accepted_at,creator_accepted_at")
      .eq("agreement_id", agreement.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("messages")
      .select("id,sender_id,body,created_at,read_at")
      .eq("agreement_id", agreement.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("creator_profiles")
      .select("id,profile_id")
      .eq("id", agreement.creator_profile_id)
      .maybeSingle(),
  ]);
  const { data: brand } = await supabase
    .from("brands")
    .select("id")
    .eq("profile_id", auth.user.id)
    .maybeSingle();
  const isBrand = Boolean(brand);
  const { data: campaignBrandProfile } = campaign?.brand_id
    ? await supabase.from("brands").select("profile_id").eq("id", campaign.brand_id).maybeSingle()
    : { data: null };
  const signedDeliverables = await Promise.all(
    (deliverables ?? []).map(async (deliverable) => {
      const signed = deliverable.media_path
        ? await supabase.storage
            .from("campaign-deliverables")
            .createSignedUrl(deliverable.media_path, 3600)
        : { data: null };
      return { ...deliverable, signedUrl: signed.data?.signedUrl ?? null };
    }),
  );
  return (
    <div className="space-y-8">
      <div>
        <Link
          href={isBrand ? "/brand/collaborations" : "/creator/collaborations"}
          className="text-sm text-muted hover:text-ink"
        >
          ← Back to collaborations
        </Link>
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.16em] text-violet-deep">
          Collaboration workspace
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
          {campaign?.name ?? "Collaboration"}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{campaign?.brief}</p>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <NegotiationPanel offers={offers ?? []} currentUserId={auth.user.id} />
        <AgreementPanel
          agreement={agreement}
          amendments={amendments ?? []}
          currentUserId={auth.user.id}
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <section className="rounded-2xl border bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-deep">
                Deliverables
              </p>
              <h2 className="mt-2 text-xl font-semibold">Content review</h2>
            </div>
            <span className="text-xs text-muted">
              {signedDeliverables.length} item{signedDeliverables.length === 1 ? "" : "s"}
            </span>
          </div>
          {!signedDeliverables.length ? (
            <p className="mt-6 text-sm text-muted">No deliverables submitted yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {signedDeliverables.map((deliverable) => (
                <article key={deliverable.id} className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-medium">{deliverable.title}</h3>
                      <p className="mt-1 text-xs text-muted">
                        Revision {deliverable.revision_number} · Due{" "}
                        {deliverable.due_at
                          ? new Date(deliverable.due_at).toLocaleDateString()
                          : "Not set"}
                      </p>
                    </div>
                    <StatusPill status={deliverable.status} />
                  </div>
                  {deliverable.description && (
                    <p className="mt-3 text-sm text-muted">{deliverable.description}</p>
                  )}
                  {deliverable.submission_notes && (
                    <p className="mt-3 rounded-lg bg-canvas p-3 text-xs text-muted">
                      {deliverable.submission_notes}
                    </p>
                  )}
                  {deliverable.signedUrl && (
                    <a
                      href={deliverable.signedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-sm font-medium text-violet-deep"
                    >
                      Open secure preview →
                    </a>
                  )}
                  {isBrand && ["submitted", "in_review"].includes(deliverable.status) && (
                    <DeliverableReview deliverableId={deliverable.id} />
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
        {!isBrand && creator?.profile_id === auth.user.id && (
          <DeliverableUpload campaignId={agreement.campaign_id} agreementId={agreement.id} />
        )}
      </div>
      {agreement.status === "completed" && (
        <ReviewForm
          campaignId={agreement.campaign_id}
          revieweeId={
            isBrand ? (creator?.profile_id ?? "") : (campaignBrandProfile?.profile_id ?? "")
          }
        />
      )}
      <CollaborationChat
        agreementId={agreement.id}
        currentUserId={auth.user.id}
        initialMessages={messages ?? []}
      />
      <ReportForm targetCampaignId={agreement.campaign_id} />
      <DisputeForm campaignId={agreement.campaign_id} />
    </div>
  );
}
