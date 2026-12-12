"use client";

import { useState, useTransition } from "react";
import { Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { submitDeliverableAction } from "@/app/collaborations/actions";

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "application/pdf",
]);
const maxBytes = 100 * 1024 * 1024;

export function DeliverableUpload({
  campaignId,
  agreementId,
}: {
  campaignId: string;
  agreementId: string;
}) {
  const [mediaPath, setMediaPath] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!allowedTypes.has(file.type)) return setStatus("Use JPG, PNG, WEBP, MP4, or PDF files.");
    if (file.size > maxBytes) return setStatus("Files must be 100 MB or smaller.");
    setStatus("Uploading securely…");
    const path = `${campaignId}/${agreementId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error } = await createClient()
      .storage.from("campaign-deliverables")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) return setStatus(error.message);
    setMediaPath(path);
    setStatus("Upload complete. Add submission details and submit for review.");
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mediaPath) return setStatus("Upload a file before submitting.");
    const form = new FormData(event.currentTarget);
    setStatus(null);
    startTransition(async () => {
      try {
        await submitDeliverableAction({
          agreementId,
          title: form.get("title"),
          description: form.get("description") ?? "",
          mediaPath,
          notes: form.get("notes") ?? "",
          dueAt: new Date(String(form.get("dueAt"))).toISOString(),
        });
        setStatus("Deliverable submitted for review.");
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Could not submit deliverable.");
      }
    });
  }
  return (
    <form onSubmit={submit} className="rounded-2xl border border-dashed bg-white p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-violet-soft text-violet-deep">
          <Upload className="size-4" />
        </span>
        <div>
          <p className="text-sm font-medium">Submit content draft</p>
          <p className="text-xs text-muted">Max 100 MB · JPG, PNG, WEBP, MP4, PDF</p>
        </div>
      </div>
      <input
        name="file"
        type="file"
        required
        onChange={upload}
        accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf"
        className="mt-5 block w-full text-sm"
      />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          Title
          <input
            name="title"
            required
            className="mt-2 w-full rounded-xl border px-3 py-2.5"
            placeholder="First cut — morning routine"
          />
        </label>
        <label className="text-sm">
          Due date
          <input
            name="dueAt"
            required
            type="datetime-local"
            className="mt-2 w-full rounded-xl border px-3 py-2.5"
          />
        </label>
        <label className="text-sm sm:col-span-2">
          Description
          <textarea
            name="description"
            className="mt-2 min-h-20 w-full rounded-xl border px-3 py-2.5"
          />
        </label>
        <label className="text-sm sm:col-span-2">
          Submission notes
          <textarea
            name="notes"
            className="mt-2 min-h-20 w-full rounded-xl border px-3 py-2.5"
            placeholder="What should the brand review?"
          />
        </label>
      </div>
      <button
        disabled={isPending || !mediaPath}
        className="mt-4 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {isPending ? "Submitting…" : "Submit for review"}
      </button>
      {status && (
        <p role="status" className="mt-3 text-sm text-muted">
          {status}
        </p>
      )}
    </form>
  );
}
