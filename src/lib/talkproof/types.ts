export type VerificationMode = "general" | "investor" | "academic" | "custom";
export type VerificationDepth = "quick" | "deep";
export type DemoScenarioId = "investor-pitch" | "academic-presentation";
export type SessionOrigin = "live" | "upload" | "demo";
export type SessionState = "active" | "completed";

export type Verdict =
  | "supported"
  | "mostly-supported"
  | "mixed"
  | "misleading"
  | "contradicted"
  | "insufficient-evidence";

export type ClaimStatus =
  | "queued"
  | "researching"
  | "challenging"
  | "synthesizing"
  | "complete"
  | "verification-error";

export type StatementClassification = "factual" | "opinion" | "prediction" | "context";
export type EvidenceRelationship = "supports" | "contradicts" | "contextual";
export type ClaimFilter =
  | "all"
  | "supported"
  | "questionable"
  | "contradicted"
  | "insufficient"
  | "unverified";

export interface TranscriptSegment {
  id: string;
  timestamp: string;
  text: string;
  classification: StatementClassification;
}

export interface EvidenceItem {
  id: string;
  title: string;
  publisher: string;
  domain: string;
  sourceType: string;
  relationship: EvidenceRelationship;
  excerpt: string;
  isSimulated: boolean;
  authority: number;
  relevance: number;
  directness: number;
  freshness: number;
  independent: boolean;
  url?: string;
  publishedAt?: string;
}

export interface Claim {
  id: string;
  number: number;
  timestamp: string;
  original: string;
  normalized: string;
  status: ClaimStatus;
  evidence: EvidenceItem[];
  verdict?: Verdict;
  confidence?: number;
  evidenceStrength?: "high" | "moderate" | "limited";
  contradiction?: "high" | "moderate" | "low";
  freshness?: "high" | "moderate" | "low";
  explanation?: string;
  challengeSummary?: string;
  evidenceGaps?: string[];
  failureReason?: string;
}

export interface TalkProofSession {
  id: string;
  title: string;
  startedAt: string;
  durationSeconds: number;
  mode: VerificationMode;
  depth: VerificationDepth;
  origin: SessionOrigin;
  state: SessionState;
  transcript: TranscriptSegment[];
  claims: Claim[];
  demoScenario?: DemoScenarioId;
  recordingName?: string;
  customSourceNames?: string[];
  endedAt?: string;
}

export interface UserSettings {
  defaultMode: VerificationMode;
  defaultDepth: VerificationDepth;
  chunkingPreset: "fast" | "balanced" | "long-context";
  sourcesPerRound: number;
  maxConcurrentVerifications: number;
}

export const DEFAULT_SETTINGS: UserSettings = {
  defaultMode: "general",
  defaultDepth: "quick",
  chunkingPreset: "balanced",
  sourcesPerRound: 5,
  maxConcurrentVerifications: 2,
};

export const MODE_LABELS: Record<VerificationMode, string> = {
  general: "General",
  investor: "Investor",
  academic: "Academic",
  custom: "Custom sources",
};

export const DEPTH_LABELS: Record<VerificationDepth, string> = {
  quick: "Quick verify",
  deep: "Deep verify",
};