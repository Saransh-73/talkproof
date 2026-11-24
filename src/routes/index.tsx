import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  CircleAlert,
  Clock3,
  FileText,
  Mic,
  Radio,
  Sparkles,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildDemoSession } from "@/lib/talkproof/demo-data";
import { readSettings, saveSession } from "@/lib/talkproof/storage";
import {
  DEFAULT_SETTINGS,
  MODE_LABELS,
  type DemoScenarioId,
  type TalkProofSession,
  type UserSettings,
  type VerificationDepth,
  type VerificationMode,
} from "@/lib/talkproof/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TalkProof — Real-time claim verification" },
      {
        name: "description",
        content: "Follow spoken claims, research evidence, and inspect assessments in real time.",
      },
      { property: "og:title", content: "TalkProof — Real-time claim verification" },
      {
        property: "og:description",
        content: "Follow spoken claims, research evidence, and inspect assessments in real time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const modeChoices: { mode: VerificationMode; description: string; icon: typeof Activity }[] = [
  { mode: "general", description: "Broad fact checking", icon: Activity },
  { mode: "investor", description: "Markets and company claims", icon: BriefcaseBusiness },
  { mode: "academic", description: "Research and study results", icon: BookOpen },
  { mode: "custom", description: "Your documents and sources", icon: FileText },
];

function makeId(): string {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `session-${Date.now().toString(36)}`;
}

function Dashboard() {
  const navigate = useNavigate();
  const recordingInput = useRef<HTMLInputElement>(null);
  const sourceInput = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<VerificationMode>(DEFAULT_SETTINGS.defaultMode);
  const [depth, setDepth] = useState<VerificationDepth>(DEFAULT_SETTINGS.defaultDepth);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [recording, setRecording] = useState<File | null>(null);
  const [customFiles, setCustomFiles] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = readSettings();
    setSettings(saved);
    setMode(saved.defaultMode);
    setDepth(saved.defaultDepth);
  }, []);

  function newSession(origin: "live" | "upload", recordingName?: string): TalkProofSession {
    const startedAt = new Date().toISOString();
    return {
      id: makeId(),
      title: origin === "upload" ? recordingName ?? "Uploaded recording" : `${MODE_LABELS[mode]} session`,
      startedAt,
      durationSeconds: 0,
      mode,
      depth,
      origin,
      state: "active",
      transcript: [],
      claims: [],
      ...(recordingName ? { recordingName } : {}),
      ...(customFiles.length > 0 ? { customSourceNames: customFiles } : {}),
    };
  }

  async function openSession(session: TalkProofSession) {
    setBusy(true);
    setNotice("");
    try {
      await saveSession(session);
      await navigate({ to: "/session/$sessionId", params: { sessionId: session.id } });
    } catch {
      setNotice("This session could not be saved in this browser. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function handleRecording(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    const supported = /\.(mp3|wav|m4a|mp4)$/i.test(file.name);
    if (!supported) {
      setNotice("Choose an MP3, WAV, M4A, or MP4 recording.");
      setRecording(null);
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      setNotice("This recording is larger than the 100 MB local selection limit.");
      setRecording(null);
      return;
    }
    setNotice("Recording selected locally. Speechmatics is not connected, so the file has not been transcribed.");
    setRecording(file);
  }

  function handleCustomSources(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    const accepted = files.filter((file) => /\.(pdf|txt|csv)$/i.test(file.name));
    if (accepted.length !== files.length) {
      setNotice("Custom sources can be PDF, TXT, or CSV files.");
    } else if (accepted.length > 0) {
      setCustomFiles((current) => [...new Set([...current, ...accepted.map((file) => file.name)])]);
      setNotice("Files are listed for this session only. Custom-source search is not connected in offline mode.");
    }
    event.currentTarget.value = "";
  }

  function startDemo(scenarioId: DemoScenarioId) {
    const session = buildDemoSession(makeId(), scenarioId, depth, new Date().toISOString());
    void openSession(session);
  }

  function startRecordingSession() {
    if (!recording) return;
    void openSession(newSession("upload", recording.name));
  }

  const selectedMode = modeChoices.find((choice) => choice.mode === mode);

  return (
    <div className="tp-enter mx-auto max-w-6xl space-y-8">
      <section className="grid gap-8 border-b border-border pb-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)] lg:items-end">
        <div className="space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-normal text-brand">
            <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
            Live claim intelligence
          </div>
          <div>
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
              Don’t just listen.
              <br />
              <span className="text-brand">Verify.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
              Keep the conversation moving while claims, context, and evidence take shape beside it.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="button" size="lg" disabled={busy} onClick={() => void openSession(newSession("live"))}>
              <Mic aria-hidden="true" />
              Start live session
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={() => recordingInput.current?.click()}>
              <Upload aria-hidden="true" />
              Upload recording
            </Button>
            <Input
              ref={recordingInput}
              className="sr-only"
              type="file"
              accept="audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,video/mp4,.mp3,.wav,.m4a,.mp4"
              aria-label="Choose an audio or MP4 recording"
              onChange={handleRecording}
            />
          </div>
          {recording ? (
            <div className="flex flex-wrap items-center gap-3 border-l-2 border-warning pl-3 text-sm">
              <span className="font-semibold">{recording.name}</span>
              <span className="text-muted-foreground">{(recording.size / (1024 * 1024)).toFixed(1)} MB</span>
              <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={startRecordingSession}>
                Open recording session
                <ArrowRight aria-hidden="true" />
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setRecording(null)}>
                Remove
              </Button>
            </div>
          ) : null}
          {notice ? (
            <p role="status" className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
              <CircleAlert className="mt-1 size-4 shrink-0 text-warning" aria-hidden="true" />
              {notice}
            </p>
          ) : null}
        </div>

        <div className="relative overflow-hidden border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Radio className="size-4 text-brand" aria-hidden="true" />
              Live session setup
            </div>
            <span className="rounded-sm bg-warning-soft px-2 py-1 text-[11px] font-bold uppercase text-warning">
              Provider setup needed
            </span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2" aria-label="Required live service connections">
            {["Speechmatics", "Bright Data", "AI/ML API"].map((provider) => (
              <div key={provider} className="border border-border bg-muted/60 px-2 py-3 text-center">
                <span className="mx-auto mb-2 grid size-7 place-items-center rounded-full bg-background text-muted-foreground">
                  <CircleAlert className="size-4" aria-hidden="true" />
                </span>
                <span className="block text-[11px] font-semibold leading-4">{provider}</span>
                <span className="mt-1 block text-[10px] text-muted-foreground">Not connected</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            Live speech can be captured by supported browsers, but real research and verdicts remain unavailable until providers are connected.
          </p>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]">
        <div className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase text-muted-foreground">Session preferences</p>
              <h2 className="mt-1 text-xl font-semibold">Choose your lens</h2>
            </div>
            <span className="text-xs text-muted-foreground">Applied to new sessions</span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Verification mode">
            {modeChoices.map((choice) => {
              const Icon = choice.icon;
              const active = mode === choice.mode;
              return (
                <Button
                  key={choice.mode}
                  type="button"
                  variant={active ? "secondary" : "outline"}
                  aria-pressed={active}
                  onClick={() => setMode(choice.mode)}
                  className={cn("h-auto min-h-16 justify-start gap-3 whitespace-normal px-3 py-3 text-left", active && "border-primary/40")}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-background text-brand">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{MODE_LABELS[choice.mode]}</span>
                    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{choice.description}</span>
                  </span>
                  {active ? <Check className="ml-auto size-4 shrink-0 text-brand" aria-hidden="true" /> : null}
                </Button>
              );
            })}
          </div>

          {mode === "custom" ? (
            <div className="border-l-2 border-brand pl-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">Custom source files</h3>
                  <p className="mt-1 text-xs text-muted-foreground">PDF, TXT, and CSV · kept for this session</p>
                </div>
                <Button type="button" size="sm" variant="outline" onClick={() => sourceInput.current?.click()}>
                  <FileText aria-hidden="true" />
                  Add files
                </Button>
                <Input
                  ref={sourceInput}
                  className="sr-only"
                  type="file"
                  accept="application/pdf,text/plain,text/csv,.pdf,.txt,.csv"
                  multiple
                  aria-label="Choose custom evidence files"
                  onChange={handleCustomSources}
                />
              </div>
              {customFiles.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {customFiles.map((name) => (
                    <li key={name} className="flex items-center gap-2 rounded-sm bg-muted px-2.5 py-1.5 text-xs">
                      <FileText className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      {name}
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-6"
                        aria-label={`Remove ${name}`}
                        onClick={() => setCustomFiles((current) => current.filter((item) => item !== name))}
                      >
                        <span aria-hidden="true">×</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
            <div>
              <p className="text-sm font-semibold">Verification depth</p>
              <p className="mt-1 text-xs text-muted-foreground">Choose speed or broader research.</p>
            </div>
            <div className="inline-flex rounded-sm border border-border bg-muted p-1" role="group" aria-label="Verification depth">
              {(["quick", "deep"] as const).map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant={depth === option ? "default" : "ghost"}
                  aria-pressed={depth === option}
                  onClick={() => setDepth(option)}
                  className="min-w-28"
                >
                  {option === "quick" ? "Quick verify" : "Deep verify"}
                </Button>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Defaults: {MODE_LABELS[settings.defaultMode]} · {settings.defaultDepth === "quick" ? "Quick verify" : "Deep verify"}
          </p>
        </div>

        <div className="space-y-4 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
            <Sparkles className="size-4 text-warning" aria-hidden="true" />
            Offline demonstrations
          </div>
          <h2 className="text-xl font-semibold">Explore a guided session</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            These scenarios use preloaded evidence fixtures. They are simulations, not live web research.
          </p>

          <DemoButton
            icon={<BriefcaseBusiness className="size-5" aria-hidden="true" />}
            title="Investor pitch"
            detail="Three market and company claims"
            meta="3 claims · Mixed outcomes"
            disabled={busy}
            onClick={() => startDemo("investor-pitch")}
          />
          <DemoButton
            icon={<BookOpen className="size-5" aria-hidden="true" />}
            title="Academic presentation"
            detail="A dataset accuracy claim"
            meta="1 claim · Contradicting fixture"
            disabled={busy}
            onClick={() => startDemo("academic-presentation")}
          />
          <div className="flex items-center gap-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            <Clock3 className="size-4 shrink-0" aria-hidden="true" />
            Session history and preferences stay in this browser.
          </div>
        </div>
      </section>
    </div>
  );
}

function DemoButton({
  icon,
  title,
  detail,
  meta,
  disabled,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  meta: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled}
      onClick={onClick}
      className="group h-auto w-full justify-start gap-3 whitespace-normal px-4 py-4 text-left"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-brand-soft text-brand">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="font-semibold">{title}</span>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
        <span className="mt-1 block text-xs font-normal text-muted-foreground">{detail}</span>
        <span className="mt-2 block text-[11px] font-semibold text-brand">{meta}</span>
      </span>
    </Button>
  );
}