import { describe, it, expect } from 'vitest';
import {
  resourcePressure,
  curiosityPressure,
  reactivityPressure,
  coherencePressure,
  computeDrives,
  renderPressureBlock,
} from '../../src/index.js';

describe('resourcePressure', () => {
  it('comfortable when runway is high', () => {
    const sig = resourcePressure({ remaining: 1000, total: 1000, burnPerCycle: 1, cyclesUsed: 0 });
    expect(sig.label).toBe('comfortable');
    expect(sig.intensity).toBeLessThan(0.4);
  });

  it('cautious when runway is medium', () => {
    const sig = resourcePressure({ remaining: 60, total: 100, burnPerCycle: 6, cyclesUsed: 7 });
    expect(sig.label).toBe('cautious');
  });

  it('urgent when runway is short', () => {
    const sig = resourcePressure({ remaining: 18, total: 100, burnPerCycle: 6, cyclesUsed: 14 });
    expect(sig.label).toBe('urgent');
    expect(sig.intensity).toBeGreaterThan(0.7);
  });

  it('exhausted when runway < 1 cycle', () => {
    const sig = resourcePressure({ remaining: 2, total: 100, burnPerCycle: 6, cyclesUsed: 16 });
    expect(sig.label).toBe('exhausted');
    expect(sig.intensity).toBe(1.0);
  });

  it('evidence includes computed runwayCycles', () => {
    const sig = resourcePressure({ remaining: 38, total: 100, burnPerCycle: 6, cyclesUsed: 14 });
    expect(sig.evidence['runwayCycles']).toBeCloseTo(6.33, 1);
  });
});

describe('curiosityPressure', () => {
  it('satisfied when fully explored', () => {
    const sig = curiosityPressure({
      exploredAreas: ['a', 'b', 'c'],
      knownAreas: ['a', 'b', 'c'],
      recentExplorationCycles: 0,
    });
    expect(sig.intensity).toBe(0);
    expect(sig.label).toBe('satisfied');
  });

  it('restless when many unexplored + long since last exploration', () => {
    const sig = curiosityPressure({
      exploredAreas: ['a'],
      knownAreas: ['a', 'b', 'c', 'd', 'e'],
      recentExplorationCycles: 30,
    });
    expect(sig.intensity).toBeGreaterThan(0.7);
    expect(sig.label).toBe('restless');
  });

  it('cooldown reduces intensity after recent exploration', () => {
    const cold = curiosityPressure({ exploredAreas: ['a'], knownAreas: ['a', 'b', 'c'], recentExplorationCycles: 30 });
    const hot = curiosityPressure({ exploredAreas: ['a'], knownAreas: ['a', 'b', 'c'], recentExplorationCycles: 0 });
    expect(cold.intensity).toBeGreaterThan(hot.intensity);
  });

  it('lists unexplored areas in evidence', () => {
    const sig = curiosityPressure({
      exploredAreas: ['marketing'],
      knownAreas: ['marketing', 'sales', 'finance'],
      recentExplorationCycles: 5,
    });
    expect(sig.evidence['unexploredAreas']).toEqual(['sales', 'finance']);
  });
});

describe('reactivityPressure', () => {
  it('quiet when no events', () => {
    const sig = reactivityPressure({ pendingEvents: [] });
    expect(sig.intensity).toBe(0);
    expect(sig.label).toBe('quiet');
  });

  it('demanding on a single high-urgency event', () => {
    const sig = reactivityPressure({ pendingEvents: [{ kind: 'inbound-email', urgency: 'high', age: 0 }] });
    expect(sig.intensity).toBeGreaterThan(0.7);
    expect(sig.label).toBe('demanding');
  });

  it('overwhelmed on critical event', () => {
    const sig = reactivityPressure({ pendingEvents: [{ kind: 'outage', urgency: 'critical', age: 0 }] });
    expect(sig.intensity).toBeGreaterThanOrEqual(0.9);
  });

  it('aged events amplify pressure', () => {
    const fresh = reactivityPressure({ pendingEvents: [{ kind: 'task', urgency: 'medium', age: 0 }] });
    const old = reactivityPressure({ pendingEvents: [{ kind: 'task', urgency: 'medium', age: 10 }] });
    expect(old.intensity).toBeGreaterThan(fresh.intensity);
  });

  it('multiple events accumulate (capped)', () => {
    const single = reactivityPressure({ pendingEvents: [{ kind: 'a', urgency: 'medium', age: 0 }] });
    const five = reactivityPressure({
      pendingEvents: [
        { kind: 'a', urgency: 'medium', age: 0 },
        { kind: 'b', urgency: 'low', age: 0 },
        { kind: 'c', urgency: 'low', age: 0 },
        { kind: 'd', urgency: 'low', age: 0 },
        { kind: 'e', urgency: 'low', age: 0 },
      ],
    });
    expect(five.intensity).toBeGreaterThan(single.intensity);
  });
});

describe('coherencePressure', () => {
  it('aligned when no actions', () => {
    const sig = coherencePressure({ selfTheoryClaims: ['I value evidence'], recentActions: [] });
    expect(sig.label).toBe('aligned');
  });

  it('detects mismatch via negation overlap', () => {
    const sig = coherencePressure({
      selfTheoryClaims: ['I never commit without evidence'],
      recentActions: [{ action: 'committed without evidence to ship Friday', confidence: 0.8 }],
    });
    expect(sig.intensity).toBeGreaterThan(0);
    expect(sig.evidence['detectedMismatchCount']).toBeGreaterThanOrEqual(1);
  });

  it('honors knownMismatches supplied by consumer', () => {
    const sig = coherencePressure({
      selfTheoryClaims: [],
      recentActions: [],
      knownMismatches: [
        { claim: 'I rely on data', action: 'guessed at the answer' },
        { claim: 'I delegate', action: 'micromanaged the team' },
      ],
    });
    expect(sig.intensity).toBeGreaterThan(0);
  });

  it('ignores low-confidence actions in detection', () => {
    const sig = coherencePressure({
      selfTheoryClaims: ['I never commit without evidence'],
      recentActions: [{ action: 'committed without evidence', confidence: 0.2 }],
    });
    expect(sig.intensity).toBeLessThan(0.15);
  });
});

describe('computeDrives + renderPressureBlock', () => {
  it('aggregates all four drives and identifies dominant', () => {
    const p = computeDrives({
      resource: { remaining: 18, total: 100, burnPerCycle: 6, cyclesUsed: 14 },
      curiosity: { exploredAreas: [], knownAreas: ['a'], recentExplorationCycles: 0 },
      reactivity: { pendingEvents: [{ kind: 'x', urgency: 'low', age: 0 }] },
      coherence: { selfTheoryClaims: [], recentActions: [] },
    });
    expect(p.dominantDrive).toBeDefined();
    expect(p.maxIntensity).toBeGreaterThan(0);
    expect(p.summary.length).toBeLessThanOrEqual(200);
  });

  it('handles missing drive inputs gracefully', () => {
    const p = computeDrives({});
    expect(p.dominantDrive).toBeUndefined();
    expect(p.maxIntensity).toBe(0);
  });

  it('renderPressureBlock produces a multi-line summary', () => {
    const p = computeDrives({
      resource: { remaining: 18, total: 100, burnPerCycle: 6, cyclesUsed: 14 },
      curiosity: { exploredAreas: ['a'], knownAreas: ['a', 'b'], recentExplorationCycles: 5 },
    });
    const block = renderPressureBlock(p);
    expect(block).toContain('CURRENT DRIVE PRESSURES');
    expect(block).toContain('DOMINANT');
    expect(block.split('\n').length).toBeGreaterThanOrEqual(2);
  });

  it('renderPressureBlock handles empty input', () => {
    const block = renderPressureBlock(computeDrives({}));
    expect(block).toContain('no inputs');
  });

  it('Constitution Principle II: no survival drive in any export', async () => {
    const mod = await import('../../src/index.js');
    const exports = Object.keys(mod);
    for (const name of exports) {
      expect(name.toLowerCase()).not.toContain('surviv');
    }
  });
});
