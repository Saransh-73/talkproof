import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, ArrowLeft, FileSearch, Radio } from "lucide-react";

import { Button } from "@/components/ui/button";
import { claimStatusLabel, verdictLabel } from "@/lib/talkproof/claims";
import { demoScenarios, stagedDemoClaim } from "@/lib/talkproof/demo-data";
import { getSession } from "@/lib/talkproof/storage";
import type { TalkProofSession } from "@/lib/talkproof/types";

export const Route = createFileRoute("/session/$sessionId")({
  head: () => ({
    meta: [
      { title: "Verification workspace | TalkProof" },
      { name: "description", content: "Review a TalkProof transcript, claims, and evidence assessment." },
      { property: "og:title", content: "Verification workspace | TalkProof" },
      { property: "og:description", content: "Review a TalkProof transcript, claims, and evidence assessment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SessionWorkspace,
});

function SessionWorkspace() {
  const { sessionId } = Route.useParams();
  const [session, setSession] = useState<TalkProofSession | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    void getSession(sessionId).then((stored) => {
      if (!active) return;
      setSession(stored);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [sessionId]);

  if (!loaded) {
    return <p className="text-sm text-muted-foreground">Opening session…</p>;
  }

  if (!session) {
    return (
      <section className="mx-auto max-w-2xl space-y-4 border border-border bg-card p-6">
        <AlertCircle className="size-5 text-warning" aria-hidden="true" />
        <h1 className="font-display text-2xl font-semibold">Session not found</h1>
        <Button asChild variant="outline">
          <Link to="/">
            <ArrowLeft aria-hidden="true" />
            Return to workspace
          </Link>
        </Button>
      </section>
    );
  }

  const scenario = session.demoScenario ? demoScenarios[session.demoScenario] : undefined;
  const transcript = scenario?.transcript ?? session.transcript;
  const claims = scenario
    ? scenario.claims.map((claim) => stagedDemoClaim(claim, "complete"))
    : session.claims;

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
            {scenario ? <FileSearch className="size-4 text-warning" aria-hidden="true" /> : <Radio className="size-4 text-brand" aria-hidden="true" />}
            {scenario ? "Offline demonstration · simulated evidence" : "Live session · not verified"}
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold sm:text-3xl">{session.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {scenario
              ? "Fixture evidence and outcomes are simulated; no live sources were retrieved."
              : "This recording has not been checked against live sources. Provider connections are not active."}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/">
            <ArrowLeft aria-hidden="true" />
            New session
          </Link>
        </Button>
      </div>

      {notice ? <p role="status" className="text-sm text-warning">{notice}</p> : null}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <p className="text-xs font-bold uppercase text-muted-foreground">Transcript</p>
              <h2 className="mt-1 text-lg font-semibold">{transcript.length} statements</h2>
            </div>
            {!scenario ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setNotice("Browser microphone capture is not available in this build. Live transcription needs provider setup.")}>
                <Radio aria-hidden="true" />
                Start listening
              </Button>
            ) : null}
          </div>
          {transcript.length === 0 ? (
            <div className="border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
              {session.recordingName
                ? `${session.recordingName} was selected locally. Speechmatics is not connected, so it has not been transcribed.`
                : "No transcript has been captured. Live transcription is unavailable until a speech provider is connected."}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {transcript.map((segment) => (
                <article key={segment.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 py-4">
                  <span className="pt-0.5 font-mono text-xs text-muted-foreground">{segment.timestamp}</span>
                  <div>
                    <p className="text-sm leading-6">{segment.text}</p>
                    <span className="mt-2 inline-flex rounded-sm bg-muted px-2 py-1 text-[11px] font-semibold capitalize text-muted-foreground">
                      {segment.classification}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between border-b border-border pb-3">
            <div>
              <p className="text-xs font-bold uppercase text-muted-foreground">Detected claims</p>
              <h2 className="mt-1 text-lg font-semibold">{claims.length} claims</h2>
            </div>
            <span className="text-xs text-muted-foreground">{session.depth === "quick" ? "Quick verify" : "Deep verify"}</span>
          </div>
          {claims.length === 0 ? (
            <div className="border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
              Claims will appear here after transcription and provider-based research are available.
            </div>
          ) : (
            <div className="space-y-3">
              {claims.map((claim) => (
                <article key={claim.id} className="border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-muted-foreground">Claim {claim.number} · {claim.timestamp}</span>
                    <span className="rounded-sm bg-muted px-2 py-1 text-xs font-semibold">
                      {claim.verdict ? verdictLabel(claim.verdict) : claimStatusLabel(claim.status)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold leading-6">{claim.normalized}</p>
                  {claim.confidence !== undefined ? (
                    <p className="mt-3 text-xs font-semibold text-brand">Evidence Confidence · {claim.confidence}%</p>
                  ) : null}
                  {claim.explanation ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{claim.explanation}</p> : null}
                  {claim.evidence.length > 0 ? (
                    <div className="mt-4 border-t border-border pt-3">
                      <p className="text-xs font-bold uppercase text-muted-foreground">Simulated evidence fixture</p>
                      {claim.evidence.map((item) => (
                        <blockquote key={item.id} className="mt-2 border-l-2 border-warning pl-3 text-sm leading-6 text-muted-foreground">
                          {item.excerpt}
                        </blockquote>
                      ))}
                    </div>
                  ) : null}
                  {claim.verdict === "insufficient-evidence" ? (
                    <p className="mt-3 text-xs text-muted-foreground">Not enough evidence is not the same as a contradiction.</p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}