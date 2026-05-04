// Coherence drive — self-theory ↔ action mismatch creates pressure.

import type { CoherenceInputs, PressureSignal } from './types.js';

/**
 * Compute coherence pressure from action ↔ self-theory mismatch.
 *
 * Heuristic detection (lightweight; consumer-supplied knownMismatches are
 * authoritative when present):
 * - For each action with confidence > 0.5, check if any self-theory claim
 *   contains negation words ("never", "avoid", "must not", etc.) about
 *   tokens that appear in the action text. Loose word-overlap heuristic.
 *
 * `knownMismatches` (supplied by the consumer's own analysis, e.g. via
 * dialectic) are added to detected mismatches.
 */
export function coherencePressure(inputs: CoherenceInputs): PressureSignal {
  const { selfTheoryClaims, recentActions, knownMismatches = [] } = inputs;

  const detected = detectMismatches(selfTheoryClaims, recentActions);
  const allMismatches = [...detected, ...knownMismatches];
  const mismatchRate = recentActions.length > 0
    ? allMismatches.length / recentActions.length
    : 0;

  const intensity = clamp01(mismatchRate * 0.6 + Math.min(0.4, allMismatches.length * 0.15));

  const label =
    intensity >= 0.7 ? 'drifting' :
    intensity >= 0.4 ? 'wavering' :
    intensity >= 0.15 ? 'mostly-aligned' :
    'aligned';

  return {
    intensity,
    label,
    evidence: {
      selfTheoryClaimCount: selfTheoryClaims.length,
      actionCount: recentActions.length,
      detectedMismatchCount: detected.length,
      knownMismatchCount: knownMismatches.length,
      mismatches: allMismatches.slice(0, 5),
      mismatchRate: Number(mismatchRate.toFixed(3)),
    },
  };
}

interface DetectedMismatch {
  claim: string;
  action: string;
}

const NEGATION_WORDS = ['never', 'avoid', 'must not', "don't", 'no ', 'not '];

function detectMismatches(
  claims: ReadonlyArray<string>,
  actions: ReadonlyArray<{ action: string; confidence: number }>,
): DetectedMismatch[] {
  const mismatches: DetectedMismatch[] = [];
  for (const claim of claims) {
    const claimLower = claim.toLowerCase();
    const containsNegation = NEGATION_WORDS.some(w => claimLower.includes(w));
    if (!containsNegation) continue;
    const claimTokens = significantTokens(claim);
    for (const action of actions) {
      if (action.confidence < 0.5) continue;
      const actionTokens = significantTokens(action.action);
      // Mismatch if action tokens overlap with claim tokens
      const overlap = countOverlap(claimTokens, actionTokens);
      if (overlap >= 1) {
        mismatches.push({ claim, action: action.action });
        break; // one mismatch per claim is enough
      }
    }
  }
  return mismatches;
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'i',
  'you', 'we', 'they', 'it', 'this', 'that', 'these', 'those', 'do', 'does',
  'did', 'have', 'has', 'had', 'will', 'would', 'could', 'should', 'shall',
  'must', 'may', 'might', 'no', 'not', 'never', 'avoid', "don't",
]);

function significantTokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w)),
  );
}

function countOverlap(a: Set<string>, b: Set<string>): number {
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n;
}

function clamp01(n: number): number {
  if (Number.isNaN(n) || n < 0) return 0;
  if (n > 1) return 1;
  return n;
}
