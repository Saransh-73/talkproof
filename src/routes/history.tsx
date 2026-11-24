import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock3, FileSearch, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { clearSessions, deleteSession, getSessions } from "@/lib/talkproof/storage";
import { MODE_LABELS, type TalkProofSession } from "@/lib/talkproof/types";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Session history | TalkProof" },
      { name: "description", content: "Review and manage saved TalkProof sessions in this browser." },
      { property: "og:title", content: "Session history | TalkProof" },
      { property: "og:description", content: "Review and manage saved TalkProof sessions in this browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const [sessions, setSessions] = useState<TalkProofSession[]>([]);
  const [ready, setReady] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  async function refresh() {
    setSessions(await getSessions());
    setReady(true);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function removeOne(id: string) {
    await deleteSession(id);
    await refresh();
  }

  async function removeAll() {
    await clearSessions();
    setConfirmClear(false);
    await refresh();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-bold uppercase text-muted-foreground">Local archive</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Session history</h1>
          <p className="mt-2 text-sm text-muted-foreground">Saved sessions are stored in this browser.</p>
        </div>
        {sessions.length > 0 ? (
          <Button type="button" size="sm" variant={confirmClear ? "destructive" : "outline"} onClick={() => (confirmClear ? void removeAll() : setConfirmClear(true))}>
            <Trash2 aria-hidden="true" />
            {confirmClear ? "Confirm clear history" : "Clear history"}
          </Button>
        ) : null}
      </div>

      {!ready ? <p className="text-sm text-muted-foreground">Loading saved sessions…</p> : null}
      {ready && sessions.length === 0 ? (
        <div className="border border-dashed border-border px-6 py-12 text-center">
          <Clock3 className="mx-auto size-6 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold">No saved sessions yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Completed demonstrations and sessions appear here.</p>
          <Button asChild className="mt-5">
            <Link to="/">Start a session</Link>
          </Button>
        </div>
      ) : null}
      <div className="divide-y divide-border">
        {sessions.map((session) => (
          <article key={session.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {session.origin === "demo" ? <FileSearch className="size-4 text-warning" aria-hidden="true" /> : <Clock3 className="size-4 text-muted-foreground" aria-hidden="true" />}
                <h2 className="font-semibold">{session.title}</h2>
                {session.origin === "demo" ? <span className="rounded-sm bg-warning-soft px-2 py-0.5 text-[10px] font-bold uppercase text-warning">Demo</span> : null}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {MODE_LABELS[session.mode]} · {new Date(session.startedAt).toLocaleString()} · {session.claims.length} claims
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild size="sm" variant="outline">
                <Link to="/session/$sessionId" params={{ sessionId: session.id }}>
                  Open session
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button type="button" size="icon" variant="ghost" aria-label={`Delete ${session.title}`} onClick={() => void removeOne(session.id)}>
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}