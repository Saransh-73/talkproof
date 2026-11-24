import type {
  Claim,
  DemoScenarioId,
  EvidenceItem,
  StatementClassification,
  TalkProofSession,
  TranscriptSegment,
  VerificationDepth,
  VerificationMode,
  Verdict,
} from "./types";

export interface DemoClaimFixture {
  id: string;
  number: number;
  timestamp: string;
  original: string;
  normalized: string;
  verdict: Verdict;
  confidence?: number;
  evidenceStrength: "high" | "moderate" | "limited";
  contradiction: "high" | "moderate" | "low";
  freshness: "high" | "moderate" | "low";
  explanation: string;
  challengeSummary: string;
  evidenceGaps: string[];
  evidence: EvidenceItem[];
}

export interface DemoScenario {
  id: DemoScenarioId;
  title: string;
  mode: VerificationMode;
  transcript: TranscriptSegment[];
  claims: DemoClaimFixture[];
}

const investorEvidence = (
  id: string,
  relationship: EvidenceItem["relationship"],
  title: string,
  excerpt: string,
  authority: number,
  relevance: number,
): EvidenceItem => ({
  id,
  title,
  publisher: "TalkProof demonstration fixture",
  domain: "Offline scenario",
  sourceType: "Scenario evidence",
  relationship,
  excerpt,
  isSimulated: true,
  authority,
  relevance,
  directness: 72,
  freshness: 64,
  independent: false,
});

const academicEvidence: EvidenceItem = {
  id: "academic-fixture-1",
  title: "Accuracy comparison result · demonstration fixture",
  publisher: "TalkProof demonstration fixture",
  domain: "Offline scenario",
  sourceType: "Research result fixture",
  relationship: "contradicts",
  excerpt:
    "The demonstration dataset includes a reported result of 93.2%, above the stated 90% ceiling. No live paper was retrieved for this offline scenario.",
  isSimulated: true,
  authority: 78,
  relevance: 92,
  directness: 88,
  freshness: 73,
  independent: false,
};

export const demoScenarios: Record<DemoScenarioId, DemoScenario> = {
  "investor-pitch": {
    id: "investor-pitch",
    title: "Investor pitch",
    mode: "investor",
    transcript: [
      {
        id: "investor-segment-1",
        timestamp: "00:12",
        text: "The global market is worth approximately $20 billion.",
        classification: "factual" satisfies StatementClassification,
      },
      {
        id: "investor-segment-2",
        timestamp: "00:21",
        text: "It is growing at 30% annually.",
        classification: "factual",
      },
      {
        id: "investor-segment-3",
        timestamp: "00:34",
        text: "Our company is already the second-largest provider in Pakistan.",
        classification: "factual",
      },
    ],
    claims: [
      {
        id: "investor-claim-1",
        number: 1,
        timestamp: "00:12",
        original: "The global market is worth approximately $20 billion.",
        normalized: "The relevant global market is worth approximately $20 billion.",
        verdict: "mostly-supported",
        confidence: 82,
        evidenceStrength: "moderate",
        contradiction: "low",
        freshness: "moderate",
        explanation:
          "The broad supply-chain visibility market is close to the stated size, but the narrower freight-visibility segment is smaller.",
        challengeSummary:
          "The market definition changes the comparison; a narrower segment does not support the broad figure on its own.",
        evidenceGaps: ["The exact market boundary is not specified in the spoken claim."],
        evidence: [
          investorEvidence(
            "investor-evidence-1a",
            "contextual",
            "Broad market-size context",
            "Scenario fixture: the broad market estimate is close to the stated figure; a narrower freight-visibility segment is smaller.",
            76,
            88,
          ),
        ],
      },
      {
        id: "investor-claim-2",
        number: 2,
        timestamp: "00:21",
        original: "It is growing at 30% annually.",
        normalized: "The relevant market is growing approximately 30% annually.",
        verdict: "misleading",
        confidence: 88,
        evidenceStrength: "high",
        contradiction: "moderate",
        freshness: "moderate",
        explanation:
          "The stated growth rate applies to a narrower segment rather than the broader market described in the pitch.",
        challengeSummary:
          "The comparison uses different market scopes, so the narrower segment's rate cannot establish broad-market growth.",
        evidenceGaps: ["A market report with a matching segment and time period is not linked in this fixture."],
        evidence: [
          investorEvidence(
            "investor-evidence-2a",
            "contextual",
            "Segment growth comparison",
            "Scenario fixture: the 30% growth figure belongs to a narrower segment, not the broader market named in the pitch.",
            81,
            94,
          ),
        ],
      },
      {
        id: "investor-claim-3",
        number: 3,
        timestamp: "00:34",
        original: "Our company is already the second-largest provider in Pakistan.",
        normalized: "The company is the second-largest provider in Pakistan.",
        verdict: "insufficient-evidence",
        evidenceStrength: "limited",
        contradiction: "low",
        freshness: "low",
        explanation: "No reliable independent ranking establishes the company's second-place position in this scenario.",
        challengeSummary: "The absence of an independent ranking is not evidence that the company is not second.",
        evidenceGaps: ["An independent ranking with a defined provider category and measurement date."],
        evidence: [],
      },
    ],
  },
  "academic-presentation": {
    id: "academic-presentation",
    title: "Academic presentation",
    mode: "academic",
    transcript: [
      {
        id: "academic-segment-1",
        timestamp: "01:08",
        text: "Existing models have never exceeded 90% accuracy on this dataset.",
        classification: "factual",
      },
    ],
    claims: [
      {
        id: "academic-claim-1",
        number: 1,
        timestamp: "01:08",
        original: "Existing models have never exceeded 90% accuracy on this dataset.",
        normalized: "No existing model has exceeded 90% accuracy on this dataset.",
        verdict: "contradicted",
        confidence: 91,
        evidenceStrength: "high",
        contradiction: "high",
        freshness: "moderate",
        explanation:
          "The offline scenario includes a reported 93.2% result, which conflicts with the absolute 90% ceiling.",
        challengeSummary:
          "The demonstration fixture provides a counterexample above 90%; it is not a live literature search.",
        evidenceGaps: ["The source paper and dataset version must be checked in live research."],
        evidence: [academicEvidence],
      },
    ],
  },
};

export function buildDemoSession(
  id: string,
  scenarioId: DemoScenarioId,
  depth: VerificationDepth,
  startedAt: string,
): TalkProofSession {
  const scenario = demoScenarios[scenarioId];
  return {
    id,
    title: `${scenario.title} · demonstration`,
    startedAt,
    durationSeconds: 0,
    mode: scenario.mode,
    depth,
    origin: "demo",
    state: "active",
    transcript: [],
    claims: [],
    demoScenario: scenarioId,
  };
}

export function stagedDemoClaim(fixture: DemoClaimFixture, status: Claim["status"]): Claim {
  if (status === "complete") return { ...fixture, status: "complete" };
  return {
    id: fixture.id,
    number: fixture.number,
    timestamp: fixture.timestamp,
    original: fixture.original,
    normalized: fixture.normalized,
    status,
    evidence: [],
  };
}