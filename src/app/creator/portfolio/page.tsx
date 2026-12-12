import { ExternalLink, ImagePlus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AuthSubmit } from "@/components/auth-form";
import { addPortfolioItemAction, deletePortfolioItemAction } from "./actions";
import { EmptyDashboardState } from "@/components/dashboard-primitives";

export default async function CreatorPortfolioPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; saved?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data: creator } = await supabase
    .from("creator_profiles")
    .select("id")
    .eq("profile_id", auth.user?.id ?? "")
    .maybeSingle();
  const { data: items } = creator
    ? await supabase
        .from("creator_portfolio_items")
        .select("id,title,description,external_url,media_type,created_at")
        .eq("creator_profile_id", creator.id)
        .order("sort_order", { ascending: true })
    : { data: [] };
  return (
    <div>
      <PageHeader
        eyebrow="Creator workspace"
        title="Portfolio"
        description="Curate real work and links that help the right brands understand your point of view."
      />
      {params?.error && (
        <p
          role="alert"
          className="mt-6 rounded-md border border-danger/20 bg-danger-soft p-3 text-sm text-danger"
        >
          {params.error}
        </p>
      )}
      {params?.saved && (
        <p
          role="status"
          className="mt-6 rounded-md border border-success/20 bg-success-soft p-3 text-sm text-success"
        >
          Portfolio updated.
        </p>
      )}
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items?.length ? (
          items.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-line bg-white p-5 shadow-panel"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid size-11 place-items-center rounded-lg bg-violet-soft text-violet-deep">
                  <ImagePlus className="size-5" />
                </span>
                <form action={deletePortfolioItemAction}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <button
                    aria-label={`Remove ${item.title}`}
                    className="rounded-md p-2 text-muted hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </form>
              </div>
              <h2 className="mt-6 font-semibold">{item.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">
                {item.description || "No description added."}
              </p>
              {item.external_url && (
                <a
                  href={item.external_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-violet-deep"
                >
                  Open work <ExternalLink className="size-4" />
                </a>
              )}
            </article>
          ))
        ) : (
          <div className="md:col-span-2 xl:col-span-3">
            <EmptyDashboardState
              title="Your portfolio is empty"
              description="Add a secure external link to a real piece of work. Portfolio uploads can be added once the storage picker is connected to this route."
            />
          </div>
        )}
      </div>
      <form
        action={addPortfolioItemAction}
        className="mt-8 max-w-2xl space-y-5 rounded-xl border border-dashed border-line bg-white p-5 sm:p-6"
      >
        <div>
          <h2 className="font-semibold">Add a portfolio link</h2>
          <p className="mt-1 text-sm text-muted">
            This creates a real portfolio record. It does not upload or copy external media.
          </p>
        </div>
        <label className="block text-sm font-medium">
          Project title
          <Input
            className="mt-2"
            name="title"
            required
            placeholder="Morning ritual — short-form video"
          />
        </label>
        <label className="block text-sm font-medium">
          Work link
          <Input
            className="mt-2"
            name="externalUrl"
            type="url"
            required
            placeholder="https://example.com/your-work"
          />
        </label>
        <label className="block text-sm font-medium">
          Description <span className="font-normal text-muted">(optional)</span>
          <Textarea
            className="mt-2"
            name="description"
            placeholder="What did you make, and what should a brand notice?"
            maxLength={1000}
          />
        </label>
        <div className="flex justify-end">
          <AuthSubmit pendingLabel="Adding item…">Add portfolio item</AuthSubmit>
        </div>
      </form>
    </div>
  );
}
