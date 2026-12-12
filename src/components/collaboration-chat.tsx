"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { sendCollaborationMessageAction } from "@/app/collaborations/actions";

type Message = {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
  read_at: string | null;
};
export function CollaborationChat({
  agreementId,
  currentUserId,
  initialMessages,
}: {
  agreementId: string;
  currentUserId: string;
  initialMessages: Message[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`agreement:${agreementId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `agreement_id=eq.${agreementId}`,
        },
        (payload) =>
          setMessages((current) =>
            current.some((message) => message.id === payload.new.id)
              ? current
              : [...current, payload.new as Message],
          ),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [agreementId]);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setError(null);
    try {
      await sendCollaborationMessageAction(agreementId, body);
      setBody("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send message.");
    }
  }
  return (
    <section className="rounded-2xl border bg-white shadow-panel">
      <div className="border-b p-5">
        <h2 className="font-semibold">Conversation</h2>
        <p className="mt-1 text-xs text-muted">
          Private to this collaboration · realtime updates enabled
        </p>
      </div>
      <div className="max-h-96 space-y-3 overflow-y-auto p-5">
        {messages.length ? (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender_id === currentUserId ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${message.sender_id === currentUserId ? "bg-ink text-white" : "bg-canvas text-ink"}`}
              >
                <p>{message.body}</p>
                <p
                  className={`mt-1 text-[11px] ${message.sender_id === currentUserId ? "text-white/50" : "text-muted"}`}
                >
                  {new Date(message.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="py-8 text-center text-sm text-muted">No messages yet.</p>
        )}
      </div>
      <form onSubmit={submit} className="flex gap-2 border-t p-4">
        <input
          aria-label="Message"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className="min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-violet"
          placeholder="Write a message…"
        />
        <button
          aria-label="Send message"
          className="grid size-10 place-items-center rounded-xl bg-violet text-white"
        >
          <Send className="size-4" />
        </button>
      </form>
      {error && <p className="px-5 pb-4 text-sm text-red-600">{error}</p>}
    </section>
  );
}
