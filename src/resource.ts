// Resource pressure — budget/runway decay. Inaction is not free.

import type { PressureSignal, ResourceInputs } from './types.js';

/**
 * Compute resource pressure from budget remaining vs burn rate.
 *
 * Intensity scales with how few cycles of runway the agent has left:
 * - >= 30 cycles → comfortable (low intensity)
 * - 5-30 cycles → cautious (medium)
 * - 1-5 cycles → urgent (high)
 * - < 1 cycle → exhausted (max)
 */
export function resourcePressure(inputs: ResourceInputs): PressureSignal {
  const { remaining, total, burnPerCycle, cyclesUsed } = inputs;
  const safeBurn = Math.max(burnPerCycle, 1e-9);
  const runwayCycles = remaining / safeBurn;

  let intensity: number;
  let label: string;
  if (runwayCycles >= 30) {
    intensity = clamp01(0.1 + (1 - Math.min(1, runwayCycles / 100)) * 0.2);
    label = 'comfortable';
  } else if (runwayCycles >= 5) {
    intensity = clamp01(0.3 + (1 - (runwayCycles - 5) / 25) * 0.3);
    label = 'cautious';
  } else if (runwayCycles >= 1) {
    intensity = clamp01(0.7 + (1 - (runwayCycles - 1) / 4) * 0.25);
    label = 'urgent';
  } else {
    intensity = 1.0;
    label = 'exhausted';
  }

  const fractionRemaining = total > 0 ? remaining / total : 0;
  return {
    intensity,
    label,
    evidence: {
      runwayCycles: Number(runwayCycles.toFixed(2)),
      remaining,
      total,
      fractionRemaining: Number(fractionRemaining.toFixed(3)),
      burnPerCycle,
      cyclesUsed,
    },
  };
}

function clamp01(n: number): number {
  if (Number.isNaN(n) || n < 0) return 0;
  if (n > 1) return 1;
  return n;
}
