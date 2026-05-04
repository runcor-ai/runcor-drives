// Reactivity drive — environment events demand response.

import type { EnvironmentEvent, EventUrgency, PressureSignal, ReactivityInputs } from './types.js';

const URGENCY_WEIGHT: Record<EventUrgency, number> = {
  low: 0.2,
  medium: 0.5,
  high: 0.8,
  critical: 1.0,
};

/**
 * Compute reactivity pressure from pending environment events.
 *
 * Multiple events compose: max-of-event-pressures with a small additive bump
 * per additional event (capped). Events that have aged amplify (overdue events
 * are more pressing than fresh ones, up to a 1.5x multiplier).
 */
export function reactivityPressure(inputs: ReactivityInputs): PressureSignal {
  const events = inputs.pendingEvents;
  if (events.length === 0) {
    return { intensity: 0, label: 'quiet', evidence: { pendingEventCount: 0 } };
  }

  const eventIntensities = events.map(e => eventIntensity(e));
  const maxIntensity = Math.max(...eventIntensities);
  // Additive bump: each event past the first adds 0.05, capped at 0.2
  const accumulationBump = Math.min(0.2, (events.length - 1) * 0.05);
  const intensity = clamp01(maxIntensity + accumulationBump);

  const label =
    intensity >= 0.9 ? 'overwhelmed' :
    intensity >= 0.7 ? 'demanding' :
    intensity >= 0.4 ? 'attentive' :
    intensity >= 0.15 ? 'idling' :
    'quiet';

  return {
    intensity,
    label,
    evidence: {
      pendingEventCount: events.length,
      maxEventUrgency: dominantUrgency(events),
      eventKinds: events.map(e => e.kind),
      maxAge: Math.max(...events.map(e => e.age)),
    },
  };
}

function eventIntensity(event: EnvironmentEvent): number {
  const base = URGENCY_WEIGHT[event.urgency];
  // Aging multiplier: 0 cycles → 1.0x, 5 cycles → 1.25x, 10+ cycles → 1.5x
  const ageMul = 1 + Math.min(0.5, event.age * 0.05);
  return clamp01(base * ageMul);
}

function dominantUrgency(events: ReadonlyArray<EnvironmentEvent>): EventUrgency {
  const order: EventUrgency[] = ['low', 'medium', 'high', 'critical'];
  let highest: EventUrgency = 'low';
  for (const e of events) {
    if (order.indexOf(e.urgency) > order.indexOf(highest)) highest = e.urgency;
  }
  return highest;
}

function clamp01(n: number): number {
  if (Number.isNaN(n) || n < 0) return 0;
  if (n > 1) return 1;
  return n;
}
