"use client";

import { useState } from "react";
import { Check, ImagePlus, MessageCircle, MoreHorizontal, Plus } from "lucide-react";
import { StatusPill } from "@/components/ui/status-pill";

export function DemoNotice() {
  return (
    <p className="rounded-xl border border-violet/20 bg-violet-soft px-4 py-3 text-xs text-violet-deep">
      Demo workspace · changes stay in this browser session and do not claim a backend write.
    </p>
  );
}

export function CreatorProfileEditor() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="max-w-3xl space-y-6">
      <DemoNotice />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
        className="rounded-2xl border bg-white p-6 shadow-panel sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Profile basics</h2>
            <p className="mt-1 text-sm text-muted">
              Give brands a clear reason to remember your point of view.
            </p>
          </div>
          <div className="grid size-14 place-items-center rounded-2xl bg-[#E7E1FF] font-semibold text-violet-deep">
            MC
          </div>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <Field label="Display name" name="name" defaultValue="Maya Chen" />
          <Field label="Handle" name="handle" defaultValue="@mayamakes" />
          <Field label="Location" name="location" defaultValue="Los Angeles, US" />
          <Field label="Primary niche" name="niche" defaultValue="Beauty & lifestyle" />
        </div>
        <label className="mt-5 block text-sm font-medium">
          Bio
          <textarea
            name="bio"
            defaultValue="Beauty, rituals, and the small details that make everyday life feel considered."
            className="mt-2 min-h-28 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-violet"
          />
        </label>
        <div className="mt-6 flex items-center justify-between gap-4 border-t pt-5">
          <span className="text-xs text-muted">Public profile preview is presentation-only.</span>
          <button className="rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white">
            Save profile
          </button>
        </div>
        {saved && (
          <p className="mt-4 text-sm text-[#328050]" role="status">
            <Check className="mr-1 inline size-4" />
            Saved to demo state.
          </p>
        )}
      </form>
    </div>
  );
}

export function PortfolioManager() {
  const [items, setItems] = useState([
    "Morning ritual — short-form video",
    "Shelf study — product photography",
  ]);
  const [title, setTitle] = useState("");
  function addItem(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setItems((current) => [...current, title.trim()]);
    setTitle("");
  }
  return (
    <div className="space-y-6">
      <DemoNotice />
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item, index) => (
          <article key={item} className="rounded-2xl border bg-white p-5 shadow-panel">
            <div className="flex items-start justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-canvas text-violet-deep">
                <ImagePlus className="size-5" />
              </span>
              <button
                type="button"
                onClick={() => setItems((current) => current.filter((entry) => entry !== item))}
                aria-label={`Remove ${item}`}
                className="rounded-lg p-2 text-muted hover:bg-canvas"
              >
                <MoreHorizontal className="size-4" />
              </button>
            </div>
            <h2 className="mt-6 font-semibold">{item}</h2>
            <p className="mt-2 text-sm text-muted">
              {index % 2 ? "Photography · Instagram" : "Video · Instagram Reels"}
            </p>
          </article>
        ))}
      </div>
      <form onSubmit={addItem} className="rounded-2xl border border-dashed bg-white p-6">
        <h2 className="font-semibold">Add a portfolio item</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Project title"
            className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm outline-none focus:border-violet"
          />
          <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white">
            <Plus className="size-4" />
            Add item
          </button>
        </div>
      </form>
    </div>
  );
}

export function CreatorApplicationsBoard() {
  const [rows, setRows] = useState([
    ["Summer skin, made social", "In review"],
    ["The everyday edit", "Shortlisted"],
    ["Weekend table", "Withdrawn"],
  ]);
  return (
    <div className="space-y-6">
      <DemoNotice />
      <div className="overflow-hidden rounded-2xl border bg-white shadow-panel">
        <div className="grid grid-cols-[1fr_140px_100px] border-b px-5 py-3 text-xs font-medium text-muted">
          <span>Campaign</span>
          <span>Status</span>
          <span />
        </div>
        {rows.map(([name, status], index) => (
          <div
            key={name}
            className="grid grid-cols-[1fr_140px_100px] items-center gap-3 border-b px-5 py-4 text-sm last:border-0"
          >
            <span className="font-medium">{name}</span>
            <StatusPill status={status} />
            <span>
              {status !== "Withdrawn" && (
                <button
                  type="button"
                  onClick={() =>
                    setRows((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? [row[0], "Withdrawn"] : row,
                      ),
                    )
                  }
                  className="text-xs font-medium text-muted hover:text-ink"
                >
                  Withdraw
                </button>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InvitationBoard() {
  const [status, setStatus] = useState("Pending");
  return (
    <div className="max-w-3xl space-y-6">
      <DemoNotice />
      <article className="rounded-2xl border bg-white p-6 shadow-panel sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Invitation from Aster & Co.</p>
            <h2 className="mt-2 text-2xl font-semibold">Summer skin, made social</h2>
          </div>
          <StatusPill status={status} />
        </div>
        <p className="mt-6 leading-7 text-muted">
          Create one short-form video and a three-frame story set around a simple summer routine.
          Usage rights and pricing are reviewed before an agreement is created.
        </p>
        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <Metric label="Budget guide" value="$1,200" />
          <Metric label="Deliverables" value="2" />
          <Metric label="Due" value="Aug 28" />
        </div>
        {status === "Pending" && (
          <div className="mt-7 flex flex-wrap gap-3 border-t pt-6">
            <button
              onClick={() => setStatus("Accepted in demo")}
              className="rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white"
            >
              Accept invitation
            </button>
            <button
              onClick={() => setStatus("Declined in demo")}
              className="rounded-xl border px-4 py-2.5 text-sm font-medium"
            >
              Decline
            </button>
          </div>
        )}
      </article>
    </div>
  );
}

export function BrandApplicationsBoard() {
  const [selected, setSelected] = useState("Maya Chen");
  const [decision, setDecision] = useState("In review");
  const applicants = [
    ["Maya Chen", "98% brief match", "$1,200"],
    ["Noah Williams", "94% brief match", "$850"],
    ["Aisha Rahman", "91% brief match", "$1,650"],
  ];
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_.75fr]">
      <DemoNotice />
      <div className="overflow-hidden rounded-2xl border bg-white shadow-panel xl:col-span-2">
        <div className="grid grid-cols-[1fr_150px_120px] border-b px-5 py-3 text-xs font-medium text-muted">
          <span>Creator</span>
          <span>Proposal</span>
          <span>Status</span>
        </div>
        {applicants.map(([name, fit, rate]) => (
          <button
            type="button"
            key={name}
            onClick={() => setSelected(name)}
            className={`grid w-full grid-cols-[1fr_150px_120px] items-center gap-3 border-b px-5 py-4 text-left text-sm last:border-0 ${selected === name ? "bg-violet-soft" : "hover:bg-canvas"}`}
          >
            <span className="font-medium">{name}</span>
            <span className="text-muted">
              {fit} · {rate}
            </span>
            <StatusPill status={selected === name ? decision : "Pending"} />
          </button>
        ))}
      </div>
      <section className="rounded-2xl border bg-white p-6 shadow-panel">
        <p className="text-xs font-medium text-muted">Selected applicant</p>
        <h2 className="mt-2 text-xl font-semibold">{selected}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Review the proposal, then move the application forward. The demo does not send an offer or
          message.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => setDecision("Shortlisted")}
            className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white"
          >
            Shortlist
          </button>
          <button
            onClick={() => setDecision("Declined")}
            className="rounded-xl border px-4 py-2.5 text-sm font-medium"
          >
            Decline
          </button>
        </div>
      </section>
      <section className="rounded-2xl border bg-ink p-6 text-white shadow-panel">
        <MessageCircle className="size-5 text-violet-300" />
        <h2 className="mt-5 font-semibold">Next step</h2>
        <p className="mt-2 text-sm leading-6 text-white/60">
          Offers and negotiation are connected to the collaboration backend but are not enabled in
          this demo view.
        </p>
      </section>
    </div>
  );
}

export function ModerationBoard() {
  const [status, setStatus] = useState("Open");
  return (
    <div className="space-y-6">
      <DemoNotice />
      <article className="rounded-2xl border bg-white p-6 shadow-panel">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-muted">Report · missing disclosure</p>
            <h2 className="mt-2 text-xl font-semibold">Summer skin, made social</h2>
          </div>
          <StatusPill status={status} />
        </div>
        <p className="mt-5 text-sm leading-6 text-muted">
          A demo report requiring a documented review reason. No moderation action is sent to
          Supabase from this screen.
        </p>
        <label className="mt-6 block text-sm font-medium">
          Review note
          <textarea
            className="mt-2 min-h-24 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-violet"
            placeholder="Document what you reviewed and why."
          />
        </label>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={() => setStatus("Under review")}
            className="rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white"
          >
            Start review
          </button>
          <button
            onClick={() => setStatus("Resolved in demo")}
            className="rounded-xl border px-4 py-2.5 text-sm font-medium"
          >
            Resolve demo report
          </button>
        </div>
      </article>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
}) {
  return (
    <label className="text-sm font-medium">
      {label}
      <input
        name={name}
        defaultValue={defaultValue}
        className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-violet"
      />
    </label>
  );
}
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-canvas p-4">
      <p className="text-lg font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  );
}
