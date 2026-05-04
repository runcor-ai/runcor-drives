// Curiosity drive — unexplored regions attract attention. Cooldown after recent exploration.

import type { CuriosityInputs, PressureSignal } from './types.js';

/**
 * Compute curiosity pressure.
 *
 * Intensity rises when:
 * - There are many unexplored areas
 * - It's been many cycles since the agent last explored
 *
 * Intensity falls (cooldown) when the agent recently explored.
 */
export function curiosityPressure(inputs: CuriosityInputs): PressureSignal {
  const { exploredAreas, knownAreas, recentExplorationCycles } = inputs;
  const explored = new Set(exploredAreas);
  const unexplored = knownAreas.filter((a) => !explored.has(a));
  const totalKnown = knownAreas.length;

  // Coverage fraction: how much of the known world has been explored
  const coverageFraction = totalKnown > 0 ? exploredAreas.length / totalKnown : 1.0;
  const unexploredFraction = 1 - coverageFraction;

  // Cooldown: recent exploration suppresses urge; long gap amplifies it
  const cooldownMultiplier = recentExplorationCycles <= 1
    ? 0.3
    : recentExplorationCycles <= 5
    ? 0.7
    : Math.min(1.4, 1 + (recentExplorationCycles - 5) / 30);

  const intensity = clamp01(unexploredFraction * cooldownMultiplier);
  const label = intensity >= 0.7 ? 'restless' : intensity >= 0.4 ? 'curious' : intensity >= 0.15 ? 'interested' : 'satisfied';

  return {
    intensity,
    label,
    evidence: {
      knownAreaCount: totalKnown,
      exploredAreaCount: exploredAreas.length,
      unexploredCount: unexplored.length,
      unexploredAreas: unexplored.slice(0, 10),
      recentExplorationCycles,
      coverageFraction: Number(coverageFraction.toFixed(3)),
    },
  };
}

function clamp01(n: number): number {
  if (Number.isNaN(n) || n < 0) return 0;
  if (n > 1) return 1;
  return n;
}
