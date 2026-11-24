import type { Claim, ClaimFilter, StatementClassification, Verdict } from "./types";

export function classifyStatement(text: string): StatementClassification {
  const value = text.trim();
  if (/\b(will|going to|expect(?:s)?|predict(?:s|ed|ion)?|forecast(?:s|ed)?)\b/i.test(value)) {
    return "prediction";
  }
  if (/\b(i think|i believe|in my opinion|best|worst|should|better than)\b/i.test(value)) {
    return "opinion";
  }
  if (
    /\b\d+(?:[,.]\d+)*(?:\s?%|\s?(?:million|billion|thousand))?\b/i.test(value) ||
    /\b(is|are|has|have|increased|decreased|grew|reached|ranked|measured|recorded|reported)\b/i.test(
      value,
    )
  ) {
    return "factual";
  }
  return "context";
}

export function extractCandidateClaims(text: string): string[] {
  return text
    .split(/(?:,\s*and\s+|\s+and\s+)/i)
    .map((part) => part.trim().replace(/^[,;\s]+|[,;\s]+$/g, ""))
    .filter((part) => part.length > 12 && classifyStatement(part) === "factual");
}

export function makeVerificationFailure(
  id: string,
  number: number,
  timestamp: string,
  text: string,
): Claim {
  return {
    id,
    number,
    timestamp,
    original: text,
    normalized: text,
    status: "verification-error",
    evidence: [],
    failureReason:
      "This statement was captured, but live research providers are not connected. No evidence was checked.",
  };
}

export function isQuestionableVerdict(verdict: Verdict | undefined): boolean {
  return (
    verdict === "mostly-supported" || verdict === "mixed" || verdict === "misleading"
  );
}

export function filterClaims(claims: Claim[], filter: ClaimFilter): Claim[] {
  switch (filter) {
    case "supported":
      return claims.filter((claim) => claim.verdict === "supported");
    case "questionable":
      return claims.filter((claim) => isQuestionableVerdict(claim.verdict));
    case "contradicted":
      return claims.filter((claim) => claim.verdict === "contradicted");
    case "insufficient":
      return claims.filter((claim) => claim.verdict === "insufficient-evidence");
    case "unverified":
      return claims.filter((claim) => claim.verdict === undefined);
    case "all":
      return claims;
  }
}

export function verdictLabel(verdict: Verdict): string {
  switch (verdict) {
    case "supported":
      return "Supported";
    case "mostly-supported":
      return "Mostly supported";
    case "mixed":
      return "Mixed";
    case "misleading":
      return "Misleading";
    case "contradicted":
      return "Contradicted";
    case "insufficient-evidence":
      return "Insufficient evidence";
  }
}

export function claimStatusLabel(status: Claim["status"]): string {
  switch (status) {
    case "queued":
      return "In queue";
    case "researching":
      return "Searching evidence";
    case "challenging":
      return "Checking contradictions";
    case "synthesizing":
      return "Preparing assessment";
    case "complete":
      return "Assessment ready";
    case "verification-error":
      return "Not verified";
  }
}

export function formatElapsed(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}