import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { saveSettings, readSettings } from "@/lib/talkproof/storage";
import { DEFAULT_SETTINGS, MODE_LABELS, type UserSettings, type VerificationDepth, type VerificationMode } from "@/lib/talkproof/types";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Verification settings | TalkProof" },
      { name: "description", content: "Set TalkProof's local defaults for verification mode, depth, and research limits." },
      { property: "og:title", content: "Verification settings | TalkProof" },
      { property: "og:description", content: "Set TalkProof's local defaults for verification mode, depth, and research limits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSettings(readSettings());
  }, []);

  function update(next: UserSettings) {
    setSettings(next);
    saveSettings(next);
    setSaved(true);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-bold uppercase text-muted-foreground">Local preferences</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Verification settings</h1>
        </div>
        <span className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
          {saved ? <Check className="size-4 text-success" aria-hidden="true" /> : <SlidersHorizontal className="size-4" aria-hidden="true" />}
          {saved ? "Saved in this browser" : "Defaults"}
        </span>
      </div>

      <section className="space-y-6">
        <SettingRow title="Default mode" detail="Used for new sessions">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(MODE_LABELS) as VerificationMode[]).map((mode) => (
              <Button key={mode} type="button" size="sm" variant={settings.defaultMode === mode ? "default" : "outline"} aria-pressed={settings.defaultMode === mode} onClick={() => update({ ...settings, defaultMode: mode })}>
                {MODE_LABELS[mode]}
              </Button>
            ))}
          </div>
        </SettingRow>

        <SettingRow title="Default depth" detail="Quick favors speed; deep checks more sources">
          <div className="flex gap-2">
            {(["quick", "deep"] as const).map((depth: VerificationDepth) => (
              <Button key={depth} type="button" size="sm" variant={settings.defaultDepth === depth ? "default" : "outline"} aria-pressed={settings.defaultDepth === depth} onClick={() => update({ ...settings, defaultDepth: depth })}>
                {depth === "quick" ? "Quick verify" : "Deep verify"}
              </Button>
            ))}
          </div>
        </SettingRow>

        <SettingRow title="Transcript chunking" detail="Controls how completed speech segments are grouped">
          <div className="flex flex-wrap gap-2">
            {(["fast", "balanced", "long-context"] as const).map((preset) => (
              <Button key={preset} type="button" size="sm" variant={settings.chunkingPreset === preset ? "default" : "outline"} aria-pressed={settings.chunkingPreset === preset} onClick={() => update({ ...settings, chunkingPreset: preset })}>
                {preset === "long-context" ? "Long context" : preset[0]?.toUpperCase() + preset.slice(1)}
              </Button>
            ))}
          </div>
        </SettingRow>

        <SettingRow title="Sources per research round" detail={`${settings.sourcesPerRound} sources`}>
          <Slider aria-label="Sources per research round" min={1} max={15} step={1} value={[settings.sourcesPerRound]} onValueChange={(value) => update({ ...settings, sourcesPerRound: value[0] ?? DEFAULT_SETTINGS.sourcesPerRound })} />
        </SettingRow>

        <SettingRow title="Concurrent verifications" detail={`${settings.maxConcurrentVerifications} claims at once`}>
          <Slider aria-label="Maximum concurrent verifications" min={1} max={5} step={1} value={[settings.maxConcurrentVerifications]} onValueChange={(value) => update({ ...settings, maxConcurrentVerifications: value[0] ?? DEFAULT_SETTINGS.maxConcurrentVerifications })} />
        </SettingRow>
      </section>

      <p className="border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
        Live verification controls are saved locally, but provider-based research is not connected in this build.
      </p>
    </div>
  );
}

function SettingRow({ title, detail, children }: { title: string; detail: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-3 border-b border-border pb-5 sm:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] sm:items-center">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
      </div>
      <div>{children}</div>
    </div>
  );
}